import Link from "next/link";
import { 
  ChevronDown, 
  Sun, 
  Clock, 
  Bell, 
  CheckCircle2, 
  Play,
  Users,
  Package,
  Activity,
  LineChart,
  FileText,
  Sparkles,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus
} from "lucide-react";
import Image from "next/image";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] font-sans selection:bg-primary/20">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-[#FAFAFA]/90 backdrop-blur border-b">
        <div className="container max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-white p-1 rounded">
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-[#111]">ECSpy</span>
          </div>
          <nav className="hidden md:flex gap-8 text-[15px] font-medium text-gray-600">
            <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
            <Link href="#pricing" className="hover:text-primary transition-colors">Pricing</Link>
            <Link href="/demo" className="hover:text-primary transition-colors">Demo</Link>
            <div className="flex items-center gap-1 cursor-pointer hover:text-primary transition-colors">
              Resources <ChevronDown className="w-4 h-4" />
            </div>
          </nav>
          <div className="flex items-center gap-6">
            <Link href="/login" className="text-[15px] font-semibold text-gray-700 hover:text-primary transition-colors">Log in</Link>
            <Link href="/register" className="text-[15px] font-semibold bg-[#111122] text-white px-5 py-2.5 rounded-lg hover:bg-black transition-colors shadow-md flex items-center gap-2">
              Start Free Trial <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-8 items-center">
          
          {/* Left Column (Hero Text) */}
          <div className="flex flex-col space-y-8 max-w-xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-[#F2EEFE] text-primary px-3 py-1.5 rounded-full text-sm font-semibold w-fit border border-[#E4DCFD]">
              <Sun className="w-4 h-4" />
              AI-Powered Competitor Monitoring
            </div>

            {/* Headline */}
            <h1 className="text-5xl lg:text-[56px] leading-[1.1] font-extrabold tracking-tight text-[#111]">
              Track Competitor Prices.<br />
              <span className="text-primary">Stay Ahead. Always.</span>
            </h1>

            {/* Sub-headline */}
            <p className="text-lg text-gray-600 leading-relaxed">
              ECSpy helps Amazon & Flipkart sellers monitor competitor prices and stock in real-time and get instant alerts on every change.
            </p>

            {/* Features Checkmarks */}
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              <div className="flex items-center gap-2 text-[15px] font-medium text-gray-700">
                <Clock className="w-5 h-5 text-primary" /> Real-time Monitoring
              </div>
              <div className="flex items-center gap-2 text-[15px] font-medium text-gray-700">
                <Bell className="w-5 h-5 text-primary" /> Instant Alerts
              </div>
              <div className="flex items-center gap-2 text-[15px] font-medium text-gray-700">
                <CheckCircle2 className="w-5 h-5 text-primary" /> Easy to Use
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link href="/register" className="inline-flex items-center justify-center gap-2 bg-[#111122] text-white px-8 py-3.5 rounded-lg text-base font-semibold hover:bg-black transition-colors shadow-lg">
                Start 7-Day Free Trial <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/demo" className="inline-flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-200 px-8 py-3.5 rounded-lg text-base font-semibold hover:bg-gray-50 transition-colors shadow-sm">
                <Play className="w-4 h-4 text-primary" /> View Demo
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="flex items-center gap-6 text-sm font-medium text-gray-500 pt-1">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" /> No Credit Card Required
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" /> Cancel Anytime
              </div>
            </div>

            {/* Stats Card */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-6 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col gap-2">
                <Users className="w-6 h-6 text-primary mb-1" />
                <span className="text-xl font-bold text-primary">500+</span>
                <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Active Sellers</span>
              </div>
              <div className="flex flex-col gap-2">
                <Package className="w-6 h-6 text-primary mb-1" />
                <span className="text-xl font-bold text-primary">50K+</span>
                <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Products Tracked</span>
              </div>
              <div className="flex flex-col gap-2">
                <Activity className="w-6 h-6 text-primary mb-1" />
                <span className="text-xl font-bold text-primary">1M+</span>
                <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Price Updates / Day</span>
              </div>
              <div className="flex flex-col gap-2">
                <CheckCircle2 className="w-6 h-6 text-primary mb-1" />
                <span className="text-xl font-bold text-primary">99.9%</span>
                <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Uptime</span>
              </div>
            </div>

          </div>

          {/* Right Column (Mock Dashboard Card) */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] overflow-hidden w-full relative">
             <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <h3 className="font-bold text-lg text-gray-900">Live Tracking Overview</h3>
                   <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Live
                   </span>
                </div>
                <button className="text-sm font-semibold text-primary border border-primary/20 bg-primary/5 px-4 py-1.5 rounded-md hover:bg-primary/10 transition-colors flex items-center gap-1.5">
                   View Dashboard <ArrowRight className="w-3.5 h-3.5" />
                </button>
             </div>

             <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                   <thead className="bg-[#FAFAFA] text-gray-500 font-semibold text-[13px] uppercase tracking-wider border-b border-gray-100">
                      <tr>
                         <th className="px-6 py-4 font-semibold">Your Product</th>
                         <th className="px-4 py-4 font-semibold text-right">Your Price</th>
                         <th className="px-4 py-4 font-semibold text-center">Competitor A</th>
                         <th className="px-4 py-4 font-semibold text-center">Competitor B</th>
                         <th className="px-4 py-4 font-semibold text-center">Competitor C</th>
                         <th className="px-6 py-4 font-semibold text-center">Status</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                      
                      {/* Row 1: Noise ColorFit */}
                      <tr className="hover:bg-gray-50/50 transition-colors group">
                         <td className="px-6 py-5 flex items-center gap-4">
                            <div className="w-12 h-12 bg-white rounded-md border border-gray-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                               <img src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=100&q=80" alt="Smartwatch" className="w-full h-full object-cover rounded-sm" />
                            </div>
                            <div>
                               <div className="font-bold text-gray-900">Noise ColorFit<br/>Pro 5</div>
                               <div className="text-xs text-gray-500 mt-0.5">Amazon</div>
                            </div>
                         </td>
                         <td className="px-4 py-5 font-bold text-gray-900 text-right text-base">₹2,499</td>
                         <td className="px-4 py-5 text-center">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="font-serif italic text-lg leading-none">a</span> ₹2,299
                            </div>
                            <div className="text-xs font-semibold text-green-600 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingDown className="w-3 h-3" /> ₹200 (8.0%)
                            </div>
                         </td>
                         <td className="px-4 py-5 text-center border-x border-gray-50 border-dashed">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="text-[#2874F0] font-bold text-lg leading-none">f</span> ₹2,549
                            </div>
                            <div className="text-xs font-semibold text-red-500 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingUp className="w-3 h-3" /> ₹50 (2.0%)
                            </div>
                         </td>
                         <td className="px-4 py-5 text-center">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <div className="w-4 h-4 bg-[#0A2821] text-white text-[10px] flex items-center justify-center rounded">C</div> ₹2,699
                            </div>
                            <div className="text-xs font-semibold text-red-500 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingUp className="w-3 h-3" /> ₹200 (8.0%)
                            </div>
                         </td>
                         <td className="px-6 py-5">
                            <div className="flex flex-col items-center gap-2">
                               <span className="bg-red-50 text-red-600 text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap border border-red-100">You're High</span>
                               {/* Sparkline Mock */}
                               <svg className="w-16 h-4 text-red-500" viewBox="0 0 64 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="0,12 16,8 32,10 48,4 64,2"></polyline></svg>
                            </div>
                         </td>
                      </tr>

                      {/* Row 2: Puma Smash */}
                      <tr className="hover:bg-gray-50/50 transition-colors group">
                         <td className="px-6 py-5 flex items-center gap-4">
                            <div className="w-12 h-12 bg-white rounded-md border border-gray-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                               <img src="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=100&q=80" alt="Sneakers" className="w-full h-full object-cover rounded-sm" />
                            </div>
                            <div>
                               <div className="font-bold text-gray-900">Puma Smash<br/>v2 Sneakers</div>
                               <div className="text-xs text-gray-500 mt-0.5">Amazon</div>
                            </div>
                         </td>
                         <td className="px-4 py-5 font-bold text-gray-900 text-right text-base">₹1,999</td>
                         <td className="px-4 py-5 text-center">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="font-serif italic text-lg leading-none">a</span> ₹1,799
                            </div>
                            <div className="text-xs font-semibold text-green-600 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingDown className="w-3 h-3" /> ₹200 (10.0%)
                            </div>
                         </td>
                         <td className="px-4 py-5 text-center border-x border-gray-50 border-dashed">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="text-[#2874F0] font-bold text-lg leading-none">f</span> ₹1,999
                            </div>
                            <div className="text-xs font-semibold text-gray-400 mt-1 flex items-center justify-center gap-0.5">
                               <Minus className="w-3 h-3" /> 0 (0.0%)
                            </div>
                         </td>
                         <td className="px-4 py-5 text-center">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="text-[#FF3E6C] font-bold text-lg leading-none">M</span> ₹2,199
                            </div>
                            <div className="text-xs font-semibold text-red-500 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingUp className="w-3 h-3" /> ₹200 (10.0%)
                            </div>
                         </td>
                         <td className="px-6 py-5">
                            <div className="flex flex-col items-center gap-2">
                               <span className="bg-green-50 text-green-600 text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap border border-green-100">Competitor Low</span>
                               {/* Sparkline Mock */}
                               <svg className="w-16 h-4 text-green-500" viewBox="0 0 64 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="0,6 16,12 32,8 48,14 64,8"></polyline></svg>
                            </div>
                         </td>
                      </tr>

                      {/* Row 3: Samsung S24 */}
                      <tr className="hover:bg-gray-50/50 transition-colors group">
                         <td className="px-6 py-5 flex items-center gap-4">
                            <div className="w-12 h-12 bg-white rounded-md border border-gray-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                               <img src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=100&q=80" alt="Smartphone" className="w-full h-full object-cover rounded-sm" />
                            </div>
                            <div>
                               <div className="font-bold text-gray-900">Samsung<br/>Galaxy S24</div>
                               <div className="text-xs text-gray-500 mt-0.5">Flipkart</div>
                            </div>
                         </td>
                         <td className="px-4 py-5 font-bold text-gray-900 text-right text-base">₹64,999</td>
                         <td className="px-4 py-5 text-center">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="font-serif italic text-lg leading-none">a</span> ₹62,999
                            </div>
                            <div className="text-xs font-semibold text-green-600 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingDown className="w-3 h-3" /> ₹2,000 (3.1%)
                            </div>
                         </td>
                         <td className="px-4 py-5 text-center border-x border-gray-50 border-dashed">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="text-[#2874F0] font-bold text-lg leading-none">f</span> ₹64,999
                            </div>
                            <div className="text-xs font-semibold text-gray-400 mt-1 flex items-center justify-center gap-0.5">
                               <Minus className="w-3 h-3" /> 0 (0.0%)
                            </div>
                         </td>
                         <td className="px-4 py-5 text-center">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="text-[#003380] font-bold text-xs tracking-tighter leading-none">RelianceDigital</span> ₹65,499
                            </div>
                            <div className="text-xs font-semibold text-red-500 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingUp className="w-3 h-3" /> ₹500 (0.8%)
                            </div>
                         </td>
                         <td className="px-6 py-5">
                            <div className="flex flex-col items-center gap-2">
                               <span className="bg-red-50 text-red-600 text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap border border-red-100">You're High</span>
                               {/* Sparkline Mock */}
                               <svg className="w-16 h-4 text-red-500" viewBox="0 0 64 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="0,14 16,14 32,10 48,6 64,2"></polyline></svg>
                            </div>
                         </td>
                      </tr>

                      {/* Row 4: Peter England */}
                      <tr className="hover:bg-gray-50/50 transition-colors group">
                         <td className="px-6 py-5 flex items-center gap-4">
                            <div className="w-12 h-12 bg-white rounded-md border border-gray-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                               <img src="https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=100&q=80" alt="Blue Shirt" className="w-full h-full object-cover rounded-sm" />
                            </div>
                            <div>
                               <div className="font-bold text-gray-900">Peter England<br/>Men Shirt</div>
                               <div className="text-xs text-gray-500 mt-0.5">Amazon</div>
                            </div>
                         </td>
                         <td className="px-4 py-5 font-bold text-gray-900 text-right text-base">₹1,299</td>
                         <td className="px-4 py-5 text-center">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="font-serif italic text-lg leading-none">a</span> ₹1,199
                            </div>
                            <div className="text-xs font-semibold text-green-600 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingDown className="w-3 h-3" /> ₹100 (7.7%)
                            </div>
                         </td>
                         <td className="px-4 py-5 text-center border-x border-gray-50 border-dashed">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="text-[#2874F0] font-bold text-lg leading-none">f</span> ₹1,349
                            </div>
                            <div className="text-xs font-semibold text-red-500 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingUp className="w-3 h-3" /> ₹50 (3.8%)
                            </div>
                         </td>
                         <td className="px-4 py-5 text-center">
                            <div className="font-bold text-gray-900 flex items-center justify-center gap-1.5">
                               <span className="text-gray-900 font-extrabold text-sm leading-none tracking-tighter">AJIO</span> ₹1,399
                            </div>
                            <div className="text-xs font-semibold text-red-500 mt-1 flex items-center justify-center gap-0.5">
                               <TrendingUp className="w-3 h-3" /> ₹100 (7.7%)
                            </div>
                         </td>
                         <td className="px-6 py-5">
                            <div className="flex flex-col items-center gap-2">
                               <span className="bg-green-50 text-green-600 text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap border border-green-100">Competitor Low</span>
                               {/* Sparkline Mock */}
                               <svg className="w-16 h-4 text-green-500" viewBox="0 0 64 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="0,8 16,4 32,8 48,12 64,8"></polyline></svg>
                            </div>
                         </td>
                      </tr>

                   </tbody>
                </table>
             </div>

             {/* Card Footer */}
             <div className="bg-[#F8F9FA] border-t border-gray-100 p-4 px-6 flex items-center justify-between text-sm text-gray-600 font-medium">
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                   Last updated: Just now
                </div>
                <div className="flex items-center gap-6">
                   <div className="flex items-center gap-1.5"><Users className="w-4 h-4 text-primary" /> 32 Competitors Tracked</div>
                   <div className="flex items-center gap-1.5"><Bell className="w-4 h-4 text-primary" /> 17 Price Changes Today</div>
                </div>
                <button className="text-primary font-bold hover:underline flex items-center gap-1">
                   View All <ArrowRight className="w-4 h-4" />
                </button>
             </div>
          </div>
        </div>

        {/* Bottom Feature Cards Row */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
           
           <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-[#F0F4FF] rounded-lg flex items-center justify-center mb-4 text-[#4F46E5] border border-[#E0E7FF]">
                 <Users className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Real-time Price & Stock Monitoring</h4>
              <p className="text-sm text-gray-500 leading-relaxed">Track competitor prices and stock 24/7 in real-time.</p>
           </div>

           <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-[#FFF0F4] rounded-lg flex items-center justify-center mb-4 text-[#E11D48] border border-[#FFE4E6]">
                 <Bell className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Instant Alerts</h4>
              <p className="text-sm text-gray-500 leading-relaxed">Get notified instantly on price drops, stock changes & more.</p>
           </div>

           <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-[#F0FDFA] rounded-lg flex items-center justify-center mb-4 text-[#0D9488] border border-[#CCFBF1]">
                 <LineChart className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Historical Price Insights</h4>
              <p className="text-sm text-gray-500 leading-relaxed">Analyze price history and identify trends to make better decisions.</p>
           </div>

           <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-[#F3E8FF] rounded-lg flex items-center justify-center mb-4 text-[#9333EA] border border-[#E9D5FF]">
                 <FileText className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-gray-900 mb-2">Easy Reports</h4>
              <p className="text-sm text-gray-500 leading-relaxed">Export data and share reports with your team in one click.</p>
           </div>

           <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center mb-4 text-gray-400 border border-gray-100">
                 <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-gray-900 mb-2">AI Insights <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded ml-1 uppercase font-semibold border border-gray-200">Coming Soon</span></h4>
              <p className="text-sm text-gray-500 leading-relaxed">AI will help you find new competitors and optimize your pricing.</p>
           </div>

        </div>
      </main>

    </div>
  );
}
