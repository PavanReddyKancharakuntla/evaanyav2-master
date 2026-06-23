
import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ProjectProvider } from './context/ProjectContext';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Layout/Header';
import { Footer } from './components/Layout/Footer';
import { Home } from './pages/Home';
import { BuilderLayout } from './pages/Builder/BuilderLayout';
import { StepProperty } from './pages/Builder/StepProperty';
import { StepHomeType } from './pages/Builder/StepHomeType';
// import { StepSize } from './pages/Builder/StepSize';
// import { StepOrientation } from './pages/Builder/StepOrientation';
import { StepBudget } from './pages/Builder/StepBudget';
import { Results } from './pages/Results';
import { Customizer } from './pages/Customizer';
import { MyProjects } from './pages/MyProjects';
import { Image2DCustomizer } from './pages/2DCustomizer';

const AppLayout = ({ children }: { children?: React.ReactNode }) => {
    const location = useLocation();
    // Hide footer on customizer for full screen feel
    const hideFooter = location.pathname.includes('/customizer');

    // Scroll to top on route change
    React.useEffect(() => {
        window.scrollTo(0, 0);
    }, [location.pathname]);

    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow">
                {children}
            </main>
            {!hideFooter && <Footer />}
        </div>
    );
};

import { Profile } from './pages/Profile';

const App = () => {
    return (
        <AuthProvider>
            <ProjectProvider>
                <HashRouter>
                    <AppLayout>
                        <Routes>
                            <Route path="/" element={<Home />} />

                            {/* Builder Routes */}
                            <Route path="/builder" element={<BuilderLayout />}>
                                {/* <Route path="property" element={<StepProperty />} /> */}
                                <Route path="homeType" element={<StepHomeType />} />
                                {/* <Route path="size" element={<StepSize />} />
                        <Route path="orientation" element={<StepOrientation />} /> */}
                                <Route path="budget" element={<StepBudget />} />
                            </Route>

                            <Route path="/results" element={<Results />} />
                            <Route path="/customizer" element={<Customizer />} />
                            <Route path="/my-projects" element={<MyProjects />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="2d" element={<Image2DCustomizer />} />

                        </Routes>
                    </AppLayout>
                </HashRouter>
            </ProjectProvider>
        </AuthProvider>

    );
};

export default App;
