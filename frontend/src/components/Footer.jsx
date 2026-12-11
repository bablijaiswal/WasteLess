import { Link } from 'react-router-dom';

function Footer() {
	return (
		<footer className="site-footer">
			<div className="container footer-grid">
				<div>
					<h3>WasteLess</h3>
					<p>
						Turning surplus food into shared meals through simple donation and pickup coordination.
					</p>
				</div>

				<div>
					<h4>Explore</h4>
					<ul>
						<li>
							<Link to="/">Home</Link>
						</li>
						<li>
							<Link to="/donate">Donate</Link>
						</li>
						<li>
							<Link to="/find-food">Find Food</Link>
						</li>
						<li>
							<Link to="/how-it-works">How It Works</Link>
						</li>
					</ul>
				</div>

				<div>
					<h4>Contact</h4>
					<ul>
						<li>support@wasteless.demo</li>
						<li>+91 90000 11223</li>
						<li>Open daily: 8:00 AM - 8:00 PM</li>
					</ul>
				</div>
			</div>
			<p className="footer-note">© {new Date().getFullYear()} WasteLess. Built for demo and integration readiness.</p>
		</footer>
	);
}

export default Footer;
