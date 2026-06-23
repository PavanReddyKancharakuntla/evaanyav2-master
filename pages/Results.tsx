

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProject } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import { useTemplates } from '../hooks/useTemplates';
import { TEMPLATES } from '../constants'; // Fallback if Firestore fails
import { Button } from '../components/UI/Button';
import { Modal } from '../components/UI/Modal';
import { ArrowRight, AlertCircle, Loader2, Check } from 'lucide-react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../src/firebase';
import { ConfirmationResult } from 'firebase/auth';

export const Results = () => {
   const { project, selectTemplate, updateProjectField } = useProject();
   const { sendOTP, verifyOTP, user, setupRecaptcha, clearRecaptcha, loginWithGoogle } = useAuth();
   const navigate = useNavigate();

   // Fetch templates from Firestore (with fallback to constants)
   const { templates: firestoreTemplates, loading: templatesLoading } = useTemplates();
   const availableTemplates = firestoreTemplates.length > 0 ? firestoreTemplates : TEMPLATES;

   const [showCustomerForm, setShowCustomerForm] = useState(false);
   const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

   // Auth State
   const [step, setStep] = useState<'details' | 'otp' | 'google_phone_collection'>('details');
   const [error, setError] = useState<string | null>(null);
   const [loading, setLoading] = useState(false);
   const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
   const [otp, setOtp] = useState('');

   // Initialize Recaptcha when modal is open and in details step
   useEffect(() => {
      if (showCustomerForm && step === 'details') {
         // Short delay to ensure DOM is ready
         const timer = setTimeout(() => {
            const element = document.getElementById('results-recaptcha-container');
            if (element) {
               setupRecaptcha('results-recaptcha-container');
            }
         }, 300);
         return () => {
            clearTimeout(timer);
            clearRecaptcha();
         };
      }
   }, [showCustomerForm, step, setupRecaptcha, clearRecaptcha]);

   const [customerDetails, setCustomerDetails] = useState({
      name: '',
      contact: '',
      email: '',
      message: ''
   });

   useEffect(() => {
      // If user is already logged in, we might want to auto-fill or skip?
      // For now, let's just pre-fill if available (auth doesn't give name directly usually unless updated)
      if (user?.phoneNumber) {
         setCustomerDetails(prev => ({ ...prev, contact: user.phoneNumber || '' }));
      }
   }, [user]);

   // Filter templates based on user selections
   // Template matches if user's selection is included in the template's array of acceptable values
   const filteredTemplates = availableTemplates.filter(t => {
      // Budget range check: minBudget <= baseCost < maxBudget
      // userBudgetLimit = min, userBudgetMax = max (Infinity for last bracket)
      if (project.userBudgetLimit > 0) {
         const isInBudgetRange = t.baseCost >= project.userBudgetLimit &&
            (project.userBudgetMax === Infinity || t.baseCost < project.userBudgetMax);
         if (!isInBudgetRange) return false;
      }

      // Orientation check (user selection must be in template's accepted orientations)
      if (project.orientation && !t.orientation.includes(project.orientation)) return false;

      // Area range check
      if (project.areaRange && !t.areaRange.includes(project.areaRange as any)) return false;

      // Layout check
      if (project.layout && !t.layout.includes(project.layout)) return false;

      // Home type check
      if (project.homeType && !t.homeType.includes(project.homeType)) return false;

      return true;
   });

   const handleCardClick = (id: string) => {
      setSelectedTemplateId(id);
   };

   const handleFinish = () => {
      if (!selectedTemplateId) {
         // Should technically be handled by default selection or disable button
         if (filteredTemplates.length > 0) {
            setSelectedTemplateId(filteredTemplates[0].id);
         } else {
            return;
         }
      }

      const templateToProcess = selectedTemplateId || (filteredTemplates.length > 0 ? filteredTemplates[0].id : null);

      if (!templateToProcess) return;

      if (user) {
         selectTemplate(templateToProcess);
         // Add templateId to URL for sharing
         navigate(`/customizer?templateId=${templateToProcess}`);
         return;
      }
      setShowCustomerForm(true);
   };

   const handleSendOTP = async (e: React.FormEvent) => {
      e.preventDefault();

      if (!customerDetails.name || !customerDetails.contact || !customerDetails.email) {
         alert('Please fill in all required fields');
         return;
      }

      // Basic phone validation for India
      const phoneRegex = /^[6-9]\d{9}$/;
      const cleanPhone = customerDetails.contact.replace(/\D/g, '').slice(-10);

      if (!phoneRegex.test(cleanPhone)) {
         alert('Please enter a valid 10-digit Indian phone number');
         return;
      }

      setLoading(true);
      try {
         const formattedPhone = `+91${cleanPhone}`;
         const result = await sendOTP(formattedPhone);
         setConfirmationResult(result);
         setStep('otp');
      } catch (error) {
         console.error('Error sending OTP:', error);
         alert('Failed to send OTP. Please try again.');
      } finally {
         setLoading(false);
      }
   };

   const handleVerifyOTP = async () => {
      if (!confirmationResult || !otp) return;

      setLoading(true);
      try {
         const user = await verifyOTP(confirmationResult, otp);

         // Save user profile to Firestore
         await setDoc(doc(db, 'users', user.uid), { // Use 'users' collection with UID document
            name: customerDetails.name,
            email: customerDetails.email,
            phone: user.phoneNumber,
            lastLogin: new Date(),
            // We can merge with existing data if needed using { merge: true }
         }, { merge: true });

         // Also send to Google Sheets for backup/lead tracking
         await sendToGoogleSheets();

         // Save to local storage as fallback
         localStorage.setItem('customerDetails', JSON.stringify(customerDetails));

         // Proceed
         if (selectedTemplateId) {
            selectTemplate(selectedTemplateId);
            // Add templateId to URL for sharing
            navigate(`/customizer?templateId=${selectedTemplateId}`);
         }
      } catch (error) {
         console.error('Error verifying OTP:', error);
         alert('Invalid OTP. Please try again.');
      } finally {
         setLoading(false);
      }
   };

   const handleGoogleLogin = async () => {
      try {
         const googleUser = await loginWithGoogle();

         // Check if we already have this user's phone number in Firestore
         const userDocRef = doc(db, 'users', googleUser.uid);
         const userDoc = await getDoc(userDocRef);

         const existingData = userDoc.exists() ? userDoc.data() : {};
         const hasPhone = googleUser.phoneNumber || existingData.phone;

         // Pre-fill name/email from Google
         setCustomerDetails(prev => ({
            ...prev,
            name: googleUser.displayName || prev.name,
            email: googleUser.email || prev.email,
            contact: hasPhone || prev.contact
         }));

         if (hasPhone) {
            // User has phone, save and proceed
            await setDoc(userDocRef, {
               name: googleUser.displayName || '',
               email: googleUser.email || '',
               phone: hasPhone,
               lastLogin: new Date(),
            }, { merge: true });

            // We can trigger save logic here directly
            if (selectedTemplateId) {
               selectTemplate(selectedTemplateId);
               // Add templateId to URL for sharing
               navigate(`/customizer?templateId=${selectedTemplateId}`);
            }
         } else {
            // User missing phone, go to Manual Phone Collection Step
            setStep('google_phone_collection');
         }

      } catch (e) {
         console.error('Google login failed', e);
         alert('Google login failed. Please try again.');
      }
   };

   const handleSaveWithManualPhone = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) return; // Should allow be called if logged in

      const cleanPhone = customerDetails.contact.replace(/\D/g, '').slice(-10);
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
         alert('Please enter a valid 10-digit Indian phone number');
         return;
      }

      setLoading(true);
      try {
         // Save complete profile
         await setDoc(doc(db, 'users', user.uid), {
            name: customerDetails.name || user.displayName || '',
            email: customerDetails.email || user.email || '',
            phone: `+91${cleanPhone}`, // Saving manual phone
            lastLogin: new Date(),
         }, { merge: true });

         // Send to Google Sheets (Lead Capture)
         await sendToGoogleSheets();

         // Proceed
         if (selectedTemplateId) {
            selectTemplate(selectedTemplateId);
            // Add templateId to URL for sharing
            navigate(`/customizer?templateId=${selectedTemplateId}`);
         }

      } catch (error) {
         console.error("Error saving profile", error);
         alert("Failed to save profile. Please try again.");
      } finally {
         setLoading(false);
      }
   };

   const sendToGoogleSheets = async () => {
      try {
         const googleSheetsUrl = 'https://script.google.com/macros/s/AKfycbyp9S_TSdh_6IEh2jfZT8meia0TNcIc8Kf9YHrxXOG-KY7oQHMDmp2jMWg2bDL3UrP9pA/exec';
         const formData = {
            name: customerDetails.name,
            contact: customerDetails.contact,
            email: customerDetails.email,
            message: customerDetails.message,
            templateId: selectedTemplateId,
            layout: project.layout,
            budget: project.userBudgetLimit
         };

         await fetch(googleSheetsUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
         });
      } catch (e) {
         console.error("Google Sheets Error", e);
      }
   }

   const formatCurrency = (val: number) => {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
   };



   return (
      <div className="min-h-screen bg-black text-white pb-20 animate-in fade-in duration-500">
         <div className="container mx-auto px-6 md:px-0 py-12">

            {/* Header */}
            <div className="text-center mx-auto mb-16 space-y-3">
               <h1 className="text-4xl md:text-[42px] font-light tracking-tight text-white">
                  Choose a Design That Fits Your Home
               </h1>
               <p className="text-xs md:text-sm text-gray-200 font-light leading-relaxed max-w-2xl mx-auto">
                  Based on your home layout and selected budget, we've curated designs that work seamlessly with your space. Each option is pre-planned for your floor plan, so what you see here is practical, buildable, and ready to customize.
               </p>
            </div>

            {/* Templates Grid */}
            {filteredTemplates.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-12 mb-20">
                  {filteredTemplates.map((t, index) => {
                     const isSelected = selectedTemplateId ? selectedTemplateId === t.id : index === 0;
                     return (
                        <div
                           key={t.id}
                           onClick={() => handleCardClick(t.id)}
                           className={`
                              relative group cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 md:border
                              ${isSelected
                                 ? 'md:border-white md:ring-1 md:ring-white shadow-2xl md:scale-[1.02]'
                                 : 'md:border-white/10 md:hover:border-white/30'
                              }
                           `}
                           style={{ minHeight: '400px' }}
                        >
                           {/* Background Image */}
                           <img
                              src={t.imageUrl}
                              alt={t.name}
                              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                           />

                           {/* Gradient Mask */}
                           <div
                              className="absolute inset-0 pointer-events-none"
                              style={{
                                 background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.7) 100%)'
                              }}
                           />

                           {/* Content Overlay */}
                           <div className="absolute bottom-0 left-0 w-full p-8 flex flex-col justify-end">
                              <h3 className="text-3xl font-medium tracking-wide text-white mb-1">
                                 {t.name}
                              </h3>
                              <p className="text-lg text-gray-200 font-light">
                                 Starting at {formatCurrency(t.baseCost).replace('₹', '')}
                              </p>
                           </div>

                           {/* Selection Indicator */}
                           <div className={`
                                 absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center 
                                 transition-all duration-300 backdrop-blur-md
                                 ${isSelected
                                 ? 'bg-white text-black opacity-100 scale-100'
                                 : 'bg-black/30 text-white/50 opacity-0 group-hover:opacity-100'
                              }
                           `}>
                              <Check className="w-4 h-4" />
                           </div>
                        </div>
                     );
                  })}
               </div>
            ) : (
               <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-white/10 mb-20">
                  <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mb-4">
                     <AlertCircle className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-xl text-white mb-2">No Matches Found</h3>
                  <p className="text-gray-400 text-center max-w-md mb-6">
                     We couldn't find any pre-designed templates strictly within your budget of {formatCurrency(project.userBudgetLimit)}.
                     Try increasing your budget.
                  </p>
                  <Button onClick={() => navigate('/builder/budget')} className="bg-white text-black hover:bg-gray-200">Adjust Budget</Button>
               </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center px-4 md:px-0 mb-32">
               <button
                  onClick={() => navigate('/builder/budget')}
                  className="flex items-center gap-2 px-6 py-3 rounded-full border border-white/10 text-gray-300 hover:text-white hover:border-white/30 bg-white/5 transition-all"
               >
                  <ArrowRight className="w-4 h-4 rotate-180" />
                  <span>Previous</span>
               </button>

               <button
                  onClick={handleFinish}
                  className="flex items-center gap-2 px-8 py-3 rounded-full bg-white text-black hover:bg-gray-200 font-medium transition-all"
               >
                  <span>Customize</span>
               </button>
            </div>

            {/* Help Section */}
            <div className="grid md:grid-cols-2 gap-12 items-center border-t border-white/10 pt-20">
               <div>
                  <h2 className="text-4xl font-light mb-2">Need Help?</h2>
                  <h2 className="text-4xl font-light mb-2">We’re here when</h2>
                  <h2 className="text-4xl font-light">you want us</h2>
               </div>
               <div className="space-y-8">
                  <p className="text-gray-300 font-light leading-relaxed max-w-md">
                     If you’d like guidance on materials or layouts, you can connect with an Evaanya designer anytime. Until then, explore freely and compare with confidence.
                  </p>
                  <button
                     onClick={() => {
                        const phone = "+918977744602";
                        const message = encodeURIComponent(
                           "Hi Evaanya Interiors! I just visited your website and I'm interested in transforming my home interiors. I'd like to know more about your process and services."
                        );
                        window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
                     }}
                     className="px-8 py-3 rounded-full bg-white text-black hover:bg-gray-200 font-medium transition-all"
                  >
                     Contact us
                  </button>
               </div>
            </div>

         </div>

         {/* Customer Details & OTP Modal */}
         <Modal
            isOpen={showCustomerForm}
            title={
               step === 'details' ? "Enter Your Details" :
                  step === 'otp' ? "Verify Phone Number" :
                     "Complete Your Profile"
            }
            onClose={() => {
               if (loading) return;
               setShowCustomerForm(false);
               setStep('details');
               setOtp('');
            }}
         >
            {/* Reuse existing modal content logic, but ensure it looks okay or adapt styles if needed. 
                The Modal component itself likely handles the white bg. 
                I will keep the internal form logic as is, assuming Modal handles isolation.
            */}
            {step === 'details' ? (
               <div className="space-y-4 text-left">
                  <p className="text-sm text-gray-400">
                     Please provide your details. We'll verify your phone number to create your secure account and save your project.
                  </p>

                  <form onSubmit={handleSendOTP} className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">
                           Name <span className="text-red-500">*</span>
                        </label>
                        <input
                           type="text"
                           required
                           value={customerDetails.name}
                           onChange={(e) => setCustomerDetails({ ...customerDetails, name: e.target.value })}
                           className="w-full px-4 py-2 bg-[#1a1a1a] border border-white/20 rounded-lg focus:ring-2 focus:ring-white/20 focus:border-white text-white placeholder-gray-500"
                           placeholder="Enter your full name"
                        />
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                           Mobile Number (India) <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                           <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">+91</span>
                           <input
                              type="tel"
                              required
                              value={customerDetails.contact}
                              onChange={(e) => {
                                 const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                                 setCustomerDetails({ ...customerDetails, contact: val });
                              }}
                              className="w-full pl-12 pr-4 py-2 bg-[#1a1a1a] border border-white/20 rounded-lg focus:ring-2 focus:ring-white/20 focus:border-white text-white placeholder-gray-500"
                              placeholder="XXXXXXXXXX"
                           />
                        </div>
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                           Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                           type="email"
                           required
                           value={customerDetails.email}
                           onChange={(e) => setCustomerDetails({ ...customerDetails, email: e.target.value })}
                           className="w-full px-4 py-2 bg-[#1a1a1a] border border-white/20 rounded-lg focus:ring-2 focus:ring-white/20 focus:border-white text-white placeholder-gray-500"
                           placeholder="your.email@example.com"
                        />
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                           Message (Optional)
                        </label>
                        <textarea
                           value={customerDetails.message}
                           onChange={(e) => setCustomerDetails({ ...customerDetails, message: e.target.value })}
                           className="w-full px-4 py-2 bg-[#1a1a1a] border border-white/20 rounded-lg focus:ring-2 focus:ring-white/20 focus:border-white text-white placeholder-gray-500"
                           rows={2}
                           placeholder="Any specific requirements?"
                        />
                     </div>

                     <div className="flex gap-3 pt-4">
                        <button
                           type="button"
                           onClick={() => setShowCustomerForm(false)}
                           disabled={loading}
                           className="flex-1 px-4 py-2 border border-white/20 text-gray-300 rounded-lg hover:bg-white/5 font-medium transition-colors disabled:opacity-50"
                        >
                           Cancel
                        </button>
                        <button
                           type="submit"
                           disabled={loading}
                           className="flex-1 px-4 py-2 bg-white text-black rounded-lg hover:bg-gray-200 font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                           {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send OTP'}
                        </button>
                     </div>
                  </form>
                  <div id="results-recaptcha-container"></div>

                  <div className="relative pt-4">
                     <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-gray-300" />
                     </div>
                     <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-gray-500">Or continue with</span>
                     </div>
                  </div>

                  <button
                     type="button"
                     onClick={handleGoogleLogin}
                     className="w-full flex items-center justify-center gap-3 px-4 py-2 border border-white/20 rounded-lg text-white bg-transparent hover:bg-white/5 font-medium transition-colors"
                  >
                     <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                     Sign in with Google
                  </button>
               </div>
            ) : step === 'otp' ? (
               <div className="space-y-6 text-left">
                  <p className="text-sm text-gray-400">
                     Enter the 6-digit code sent to <b>+91 {customerDetails.contact}</b>
                  </p>

                  <div>
                     <input
                        type="text"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        className="w-full px-4 py-3 text-center text-2xl tracking-widest bg-[#1a1a1a] border border-white/20 rounded-lg focus:ring-2 focus:ring-white/20 focus:border-white text-white"
                        placeholder="000000"
                        autoFocus
                     />
                  </div>

                  <div className="flex gap-3">
                     <button
                        onClick={() => setStep('details')}
                        disabled={loading}
                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
                     >
                        Back
                     </button>
                     <button
                        onClick={handleVerifyOTP}
                        disabled={loading || otp.length !== 6}
                        className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                     >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & Continue'}
                     </button>
                  </div>
               </div>
            ) : (
               // Step: google_phone_collection
               <div className="space-y-4 text-left">
                  <p className="text-sm text-gray-600">
                     Almost done! Please add your phone number so we can contact you about your design.
                  </p>

                  <form onSubmit={handleSaveWithManualPhone} className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                           Mobile Number (India) <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                           <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">+91</span>
                           <input
                              type="tel"
                              required
                              value={customerDetails.contact}
                              onChange={(e) => {
                                 const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                                 setCustomerDetails({ ...customerDetails, contact: val });
                              }}
                              className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent text-black"
                              placeholder="XXXXXXXXXX"
                              autoFocus
                           />
                        </div>
                     </div>

                     <div className="flex gap-3 pt-4">
                        <button
                           type="button"
                           onClick={() => setShowCustomerForm(false)}
                           disabled={loading}
                           className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
                        >
                           Cancel
                        </button>
                        <button
                           type="submit"
                           disabled={loading || customerDetails.contact.length < 10}
                           className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                           {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save & Continue'}
                        </button>
                     </div>
                  </form>
               </div>
            )}
         </Modal>
      </div>
   );
};
