import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#8C7D6B] text-white py-16">
      <div className="max-w-5xl mx-auto px-6 md:px-12">
        {/* Large Brand */}
        <div className="text-center mb-16">
          <Link to="/" className="text-[40px] font-bold tracking-tight text-white inline-block hover:opacity-90 transition-opacity">
            VisionSpace
          </Link>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left mb-16 max-w-3xl mx-auto">
          <div>
            <h4 className="font-bold text-white/50 text-[13px] tracking-widest uppercase mb-6">Product</h4>
            <ul className="space-y-4">
              <li><Link to="/" className="text-sm font-medium hover:text-white/70 transition-colors">Home</Link></li>
              <li><a href="#features-section" className="text-sm font-medium hover:text-white/70 transition-colors">Features</a></li>
              <li><Link to="/about" className="text-sm font-medium hover:text-white/70 transition-colors">About Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white/50 text-[13px] tracking-widest uppercase mb-6">Support</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-sm font-medium hover:text-white/70 transition-colors">Help Center</a></li>
              <li><a href="#" className="text-sm font-medium hover:text-white/70 transition-colors">Support</a></li>
              <li><a href="#" className="text-sm font-medium hover:text-white/70 transition-colors">FAQs</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white/50 text-[13px] tracking-widest uppercase mb-6">Legal</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-sm font-medium hover:text-white/70 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-sm font-medium hover:text-white/70 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-sm font-medium hover:text-white/70 transition-colors">Cookie Policy</a></li>
            </ul>
          </div>
        </div>

        {/* Divider + Copyright */}
        <div className="pt-8 border-t border-white/[0.15] text-center">
          <p className="text-[13px] text-white/50 font-medium">
            &copy; {new Date().getFullYear()} VisionSpace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
