import jsPDF from 'jspdf';
import { Project } from '../types';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../src/firebase';

interface CustomerDetails {
    name: string;
    contact: string;
    email: string;
    message?: string;
}

interface RoomConfig {
    name: string;
    categories: string[];
    sortOrder: number;
    isActive: boolean;
}

// Fetch room configuration from Firestore
const fetchRoomOrder = async (): Promise<string[]> => {
    try {
        const roomsRef = collection(db, 'room_config');
        const snapshot = await getDocs(roomsRef);

        if (snapshot.docs.length > 0) {
            const configs = snapshot.docs
                .map(doc => ({ ...doc.data() } as RoomConfig))
                .filter(c => c.isActive)
                .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

            return configs.map(c => c.name);
        }
    } catch (error) {
        console.error('Error fetching room order:', error);
    }

    // Fallback order
    return ['Entrance', 'Living Room', 'Dining Room', 'Kitchen', 'Master Bedroom', "Children's Bedroom", 'Guest Bedroom', 'Additionals'];
};

export const generateQuotationPDF = async (project: Project, customerDetails: CustomerDetails) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPos = 20;

    // Header with Logo
    try {
        const logoUrl = '/EvaanyaLogoDark.png';
        const img = new Image();
        img.src = logoUrl;
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
        });

        // Calculate aspect ratio to fit logo nicely
        const logoWidth = 50;
        const logoHeight = (img.height / img.width) * logoWidth;

        doc.addImage(img, 'PNG', 15, yPos, logoWidth, logoHeight);

        // DESIGN ESTIMATE on the right
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(40, 40, 40);
        doc.text('DESIGN ESTIMATE', pageWidth - 15, yPos + 5, { align: 'right' });

        yPos += Math.max(logoHeight, 15) + 5;

    } catch (e) {
        console.error("Error loading logo:", e);
        // Fallback
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(40, 40, 40);
        doc.text('EVAANYA INTERIORS', pageWidth / 2, yPos, { align: 'center' });
        yPos += 15;
    }

    // Customer Details Section
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(`Estimate for ${customerDetails.name}`, 15, yPos);

    // Project Details on the right side
    const rightX = pageWidth - 15;
    let rightY = yPos + 5;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0); // Black

    doc.text(project.layout || 'Custom Layout', rightX, rightY, { align: 'right' });
    rightY += 5;
    doc.text(`${project.areaRange} - ${project.homeType}`, rightX, rightY, { align: 'right' });
    rightY += 5;

    // Determine Budget Tier Name
    let tierName = 'Element';
    // @ts-ignore - tier dynamic property
    if (project.templateData?.tier) {
        // @ts-ignore
        tierName = project.templateData.tier;
    } else {
        // Fallback logic based on budget
        if (project.budget >= 1800000) tierName = 'Bespoke';
        else if (project.budget >= 1400000) tierName = 'Signature';
        else tierName = 'Element';
    }

    doc.text(`${tierName}`, rightX, rightY, { align: 'right' });

    yPos += 6;

    // Conditional Contact Info
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    // Check validation (not null, not '-', not empty)
    const hasContact = customerDetails.contact && customerDetails.contact !== '-' && customerDetails.contact.trim() !== '';
    const hasEmail = customerDetails.email && customerDetails.email !== '-' && customerDetails.email.trim() !== '';

    if (hasContact) {
        doc.text(customerDetails.contact, 15, yPos);
        yPos += 5;
    }

    if (hasEmail) {
        doc.text(customerDetails.email, 15, yPos);
        yPos += 5;
    }

    doc.text(`${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`, 15, yPos);

    // Sync yPos with right side if needed
    yPos = Math.max(yPos, rightY) + 10;

    // Items Breakdown
    // Items Breakdown
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    // Header for columns
    let startY = yPos;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('#', 15, yPos);
    doc.text('ITEM NAME', 25, yPos);
    doc.text('QTY.', 115, yPos, { align: 'right' });
    doc.text('UNIT', 120, yPos);
    doc.text('PRICE/UNIT', 165, yPos, { align: 'right' });
    doc.text('AMOUNT(in Rs)', pageWidth - 15, yPos, { align: 'right' });

    yPos += 8;

    // Fetch room order from Firestore
    const roomOrder = await fetchRoomOrder();

    // Group items by room, then by category, preserving CSV order for fallback
    const roomGroups: Record<string, Record<string, typeof project.items>> = {};
    project.items
        .filter(item => item.qty > 0)
        .sort((a, b) => (a as any).sortOrder - (b as any).sortOrder) // Preserve CSV order for products
        .forEach(item => {
            if (!roomGroups[item.room]) {
                roomGroups[item.room] = {};
            }
            if (!roomGroups[item.room][item.category]) {
                roomGroups[item.room][item.category] = [];
            }
            roomGroups[item.room][item.category].push(item);
        });

    // Fetch detailed config including categories
    const roomConfigsFull: RoomConfig[] = [];
    try {
        const roomsRef = collection(db, 'room_config');
        const snapshot = await getDocs(roomsRef);
        snapshot.docs.forEach(doc => {
            roomConfigsFull.push({ ...doc.data() } as RoomConfig);
        });
    } catch (e) { console.error("Error fetching full config", e); }

    const getRoomCategoryOrder = (roomName: string): string[] => {
        const config = roomConfigsFull.find(c => c.name === roomName && c.isActive);
        return config?.categories || [];
    };

    // Sort rooms according to Firestore configuration
    const sortedRooms = roomOrder.filter(room => roomGroups[room]);

    // Add any rooms not in config (fallback)
    Object.keys(roomGroups).forEach(room => {
        if (!sortedRooms.includes(room)) {
            sortedRooms.push(room);
        }
    });

    // Render each room's categories with detailed breakdown
    sortedRooms.forEach((room) => {
        const categoriesMap = roomGroups[room];

        // --- NEW LOGIC: Sort Categories based on Config ---
        const availableCategories = Object.keys(categoriesMap);
        const configuredOrder = getRoomCategoryOrder(room);

        const sortedCategories = availableCategories.sort((catA, catB) => {
            const indexA = configuredOrder.indexOf(catA);
            const indexB = configuredOrder.indexOf(catB);

            // Both in config: use config order
            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            // Only A in config: A comes first
            if (indexA !== -1) return -1;
            // Only B in config: B comes first
            if (indexB !== -1) return 1;

            // Neither in config: maintain CSV order (fallback)
            // Since availableCategories came from roomGroups keys (insertion order usually preserved in V8 but let's compare product sortOrder)
            const minOrderA = Math.min(...categoriesMap[catA].map(p => (p as any).sortOrder ?? 999999));
            const minOrderB = Math.min(...categoriesMap[catB].map(p => (p as any).sortOrder ?? 999999));
            return minOrderA - minOrderB;
        });

        // Check if we need a new page
        if (yPos > pageHeight - 50) {
            doc.addPage();
            yPos = 20;
        }

        // Room header
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text(room, 15, yPos);

        yPos += 2;
        // Draw thick brown line under room name
        doc.setDrawColor(62, 39, 20); // Dark Brown
        doc.setLineWidth(1.5);
        doc.line(15, yPos, pageWidth - 15, yPos);
        doc.setLineWidth(0.1); // Reset

        yPos += 8;

        // Render each category within the room
        sortedCategories.forEach((category) => {
            const items = categoriesMap[category];
            // Category subheader
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text(category, 15, yPos);
            yPos += 6;

            // Category items with details
            doc.setFontSize(9);
            doc.setTextColor(0, 0, 0);

            items.forEach((item, index) => {
                if (yPos > pageHeight - 25) {
                    doc.addPage();
                    yPos = 20;
                }

                // #
                doc.setFont('helvetica', 'normal');
                doc.text(`${index + 1}`, 15, yPos);

                // Item Name
                const productName = item.name.length > 35 ? item.name.substring(0, 32) + '...' : item.name;
                doc.text(productName, 25, yPos);

                // Qty - Use CSV "Quantity" field if available, otherwise fall back to UI qty
                const displayQty = item.quantity || item.qty;
                doc.text(`${displayQty}`, 115, yPos, { align: 'right' });

                // Unit - Use CSV "Product Unit" field
                const displayUnit = item.unit || '-';
                doc.text(displayUnit, 120, yPos);

                // Price/Unit - Use CSV "Price per Unit" field
                const displayPricePerUnit = item.pricePerUnit
                    ? `${item.pricePerUnit.toLocaleString('en-IN')}`
                    : (item.costPerUnit ? `${parseInt(item.costPerUnit).toLocaleString('en-IN')}` : '-');
                doc.text(displayPricePerUnit, 165, yPos, { align: 'right' });

                // Amount
                const itemTotal = item.unitPrice * item.qty;
                doc.text(`${itemTotal.toLocaleString('en-IN')}`, pageWidth - 15, yPos, { align: 'right' });

                yPos += 8; // More spacing as per image
            });

            yPos += 5; // Extra space after category
        });

        yPos += 5;
    });

    // Check if we need a new page for summary
    if (yPos > pageHeight - 60) {
        doc.addPage();
        yPos = 20;
    }

    // Summary Section
    yPos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    // Calculate Totals
    const subTotal = project.totals.grandTotal;
    const taxAmount = Math.round(subTotal * 0.18);
    const finalTotal = subTotal + taxAmount;

    // Item Total
    doc.text('Item Total', pageWidth - 80, yPos);
    doc.text(`Rs. ${subTotal.toLocaleString('en-IN')}`, pageWidth - 15, yPos, { align: 'right' });
    yPos += 6;

    // Tax
    doc.text('Taxes (18%)', pageWidth - 80, yPos);
    doc.text(`Rs. ${taxAmount.toLocaleString('en-IN')}`, pageWidth - 15, yPos, { align: 'right' });
    yPos += 15;

    // Grand Total Bar
    doc.setFillColor(61, 32, 11); // Dark Brown

    // Adjust rect position and height to center text better
    const boxHeight = 14;
    const boxY = yPos - 10;
    doc.rect(15, boxY, pageWidth - 30, boxHeight, 'F');

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255); // White

    // Explicitly vertically center text in box
    // Box touches yPos-10 to yPos+4. Middle is yPos-3.
    // Text baseline usage... let's just use manual visual centering.
    // If boxY is top, middle is boxY + 7.
    // Text usually sits on baseline. 14pt text roughly 5mm height.
    // Let's put baseline at boxY + 10.
    const textY = boxY + 8.3;

    doc.text('Grand Total', 25, textY);
    doc.text(`INR ${finalTotal.toLocaleString('en-IN')}`, pageWidth - 25, textY, { align: 'right' });

    yPos += 20;

    // Notes Section
    // Ensure we don't break unnecessarily, only if very close to bottom
    if (yPos > pageHeight - 60) {
        doc.addPage();
        yPos = 20;
    }

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Notes:', 15, yPos);
    yPos += 6;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');

    const notes = [
        "1. BWP-grade plywood / blockboard from Greenply / Century or equivalent brands, and HDHMR from Action Tessa or equivalent brands, will be used with a 10-year warranty.",
        "2. Laminates from Merino / Greenlam / Virgo / Century Laminates or equivalent brands will be used.",
        "3. Hardware fittings from Hettich / Nimmi or equivalent brands will be used.",
        "4. Wardrobe shutter material would be Plywood / HDHMR.",
        "5. 1 mm laminates will be used for shutters and exposed sides, and 0.72 mm liner laminates (off-white / color) will be used for the carcass.",
        "6. All hinges and channels shall be soft-close.",
        "7. 2 mm edge band will be used for shutters and 0.8 mm edge band will be used for the carcass."
    ];

    notes.forEach(note => {
        const lines = doc.splitTextToSize(note, pageWidth - 30);
        doc.text(lines, 15, yPos);
        yPos += 5 * lines.length;
    });

    yPos += 10;

    // Terms & Conditions
    // Check space
    if (yPos > pageHeight - 60) {
        doc.addPage();
        yPos = 20;
    }

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Terms & Conditions', 15, yPos);
    yPos += 6;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const termsText = "50% advance payment is required to confirm the booking. 40% payment before the delivery of materials to the site. Remaining 10% payment upon successful project completion. This quotation is valid for 15 days from the date of issue. The timeline provided is an estimate and may vary depending on site readiness. Any additional changes requested during execution will be charged separately. Electricity and water required for the work must be provided by the client.";

    const termsLines = doc.splitTextToSize(termsText, pageWidth - 30);
    doc.text(termsLines, 15, yPos);
    yPos += termsLines.length * 5;

    yPos += 10;

    // Customer Message (if provided)
    if (customerDetails.message) {
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(40, 40, 40);
        doc.text('Customer Message:', 15, yPos);
        yPos += 5;

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(80, 80, 80);
        const messageLines = doc.splitTextToSize(customerDetails.message, pageWidth - 30);
        doc.text(messageLines, 15, yPos);
        yPos += messageLines.length * 5;
    }

    // Footer
    yPos = pageHeight - 20;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(150, 150, 150);
    doc.text('This is an estimated quotation. Final pricing may vary based on material selection, site conditions, and customizations.', pageWidth / 2, yPos, { align: 'center' });
    yPos += 5;
    doc.text('Thank you for choosing Evaanya Interiors!', pageWidth / 2, yPos, { align: 'center' });

    // Generate filename
    const filename = `Evaanya_Estimate_${customerDetails.name.replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`;

    // Save the PDF
    doc.save(filename);
};
