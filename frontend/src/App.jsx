import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import './App.css';
import './mockup.css';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import DonateFood from './dashboard/DonateFood';
import Account from './pages/Account';
import Donate from './pages/Donate';
import FindFood from './pages/FindFood';
import FoodDetails from './pages/FoodDetails';
import Home from './pages/Home';
import HowItWorks from './pages/HowItWorks';
import Login from './pages/Login';
import Signup from './pages/Signup';

function ScrollToTop() {
	const { pathname } = useLocation();
	useEffect(() => {
		window.scrollTo({ top: 0, behavior: 'instant' });
	}, [pathname]);
	return null;
}

function SiteLayout({ children }) {
	return (
		<div className="app-shell">
			<Navbar />
			<main className="app-main">{children}</main>
			<Footer />
		</div>
	);
}

function App() {
	return (
		<AuthProvider>
			<BrowserRouter>
<ScrollToTop />
				<Routes>
					<Route
						path="/"
						element={
							<SiteLayout>
								<Home />
							</SiteLayout>
						}
					/>
					<Route
						path="/donate"
						element={
							<SiteLayout>
								<Donate />
							</SiteLayout>
						}
					/>
					<Route
						path="/find-food"
						element={
							<SiteLayout>
								<FindFood />
							</SiteLayout>
						}
					/>
					<Route
						path="/how-it-works"
						element={
							<SiteLayout>
								<HowItWorks />
							</SiteLayout>
						}
					/>
					<Route
						path="/food/:id"
						element={
							<SiteLayout>
								<FoodDetails />
							</SiteLayout>
						}
					/>
					<Route
						path="/login"
						element={
							<SiteLayout>
								<Login />
							</SiteLayout>
						}
					/>
					<Route
						path="/signup"
						element={
							<SiteLayout>
								<Signup />
							</SiteLayout>
						}
					/>

					<Route
						path="/dashboard/donate-food"
						element={
							<ProtectedRoute>
								<SiteLayout>
									<DonateFood />
								</SiteLayout>
							</ProtectedRoute>
						}
					/>
					<Route
						path="/account"
 element={<ProtectedRoute><SiteLayout><Account /></SiteLayout></ProtectedRoute>}
					/>

					<Route path="*" element={<Navigate to="/" replace />} />
				</Routes>
			</BrowserRouter>
		</AuthProvider>
	);
}

export default App;
