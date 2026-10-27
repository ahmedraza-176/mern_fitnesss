import { Link } from "react-router-dom";
import { Activity, ArrowUpRight } from "lucide-react";

export default function Footer() {
    return (
        <footer className="site-footer"> 
          <div className="container footer-main">
               <div className="footer-brand"><Link to="/" className="brand"><span className="brand-mark"><Activity size={20} /></span><span>ElevFit</span></Link><p>Elevate Your Fitness, Track Today. Elevate Tomorrow.</p><Link to='/register' className="footer-cta">Start your journey <ArrowUpRight size={16} /></Link></div>
               <div className="footer-col"><strong>Explore</strong><Link to="/features">Features</Link><Link to="/about">About</Link><Link to="/help">Help Center</Link></div>
               <div className="footer-col"><strong>Get in touch</strong><Link to="/contact">Contact</Link><a href="mailto:tahirhatim000@gmail.com">Email Support</a><Link to="/help">FAQs</Link></div>
               <div className="footer-col"><strong>Legal</strong><Link to="/privacy">Privacy Policy</Link><Link to="terms">Terms of use</Link></div>
          </div><div className="container footer-bottom"><span>© {new Date().getFullYear()} ElveFit. All right reserved.</span><span>Made for progress, not prefection.</span></div>
       </footer>
    )  
}