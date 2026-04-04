import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';

const Home = () => {
  useEffect(() => {
    AOS.init({
      duration: 900,
      once: true,
      easing: 'ease-in-out',
    });
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="relative pt-[20px] pb-8 md:pt-[30px] md:pb-12 lg:pb-16 overflow-hidden bg-surface">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16 items-center">
          <div className="z-10 text-center md:text-left" data-aos="fade-right">
            <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-primary leading-[1.1] tracking-tight mb-4 sm:mb-6">
              Connecting Help <br className="hidden sm:block" />with Humanity
            </h1>
            <p className="text-on-surface-variant text-base sm:text-lg lg:text-xl max-w-lg mx-auto md:mx-0 mb-8 sm:mb-10 leading-relaxed">
              A streamlined emergency response platform designed to bridge the gap between those in urgent need and the local heroes ready to provide immediate support.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <Link to="/register?role=requester" className="w-full sm:w-auto bg-primary text-on-primary px-8 py-3.5 sm:py-4 rounded-full font-bold text-sm sm:text-base hover:bg-primary-container hover:scale-105 hover:shadow-lg transition-all active:scale-95 duration-300 text-center">
                Request Help Now
              </Link>
              <Link to="/register?role=volunteer" className="w-full sm:w-auto bg-secondary-container text-on-secondary-container px-8 py-3.5 sm:py-4 rounded-full font-bold text-sm sm:text-base hover:opacity-90 hover:scale-105 hover:shadow-lg transition-all active:scale-95 duration-300 text-center">
                Become a Volunteer
              </Link>
            </div>
          </div>
          <div className="relative mt-8 md:mt-0 w-full max-w-md mx-auto md:max-w-none" data-aos="fade-left">
            <div className="aspect-square rounded-[3rem] overflow-hidden bg-surface-container-high shadow-xl shadow-on-surface/5 hover:scale-[1.02] hover:shadow-2xl transition-all duration-500">
              <img 
                alt="Community Support" 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBtlCyhPXSwanPbZFNG3sLl1udDmR5TuiUP4gRWHs3zI1fmZqLYY6wx8Tq2ikYcAZLzzmCQEd7nkwW5OM4PPAzWUly5RLBFBIWq9CqKguDOTZA0UZMVJAEO_y5qdloEEMYbp1dZBHqKhC0vwclWdT51yPZ-Ak-U--uoxD-Q6JvRQ7H34iK17SixOBRNrDSY9VLk9TN-_zn2kHS4UNdhLOsz3YYqebQPjSCYuhQdapIrYdmwLIw78Fjesw4UJR8bygmheHajU8gdvRE"
              />
            </div>
            {/* Asymmetric Decorative Element */}
            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-secondary/10 rounded-full blur-3xl -z-10"></div>
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10"></div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-surface-container-low scroll-mt-24" id="how-it-works">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="text-center mb-16" data-aos="fade-up">
            <span className="text-secondary font-bold tracking-widest uppercase text-xs mb-4 block">The Process</span>
            <h2 className="font-headline text-4xl font-bold text-primary">How CareConnect Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            <div className="flex flex-col items-center text-center group bg-surface p-8 rounded-3xl hover:-translate-y-3 hover:shadow-xl transition-all duration-300" data-aos="fade-up" data-aos-delay="100">
              <div className="w-20 h-20 bg-surface-container-highest rounded-full flex items-center justify-center mb-8 shadow-sm group-hover:bg-primary group-hover:text-on-primary transition-all duration-500">
                <span className="material-symbols-outlined text-3xl">emergency</span>
              </div>
              <h3 className="font-headline text-xl font-bold mb-4">1. Request Help</h3>
              <p className="text-on-surface-variant leading-relaxed">Fill out a simple form detailing your immediate needs, from food to medical assistance.</p>
            </div>
            <div className="flex flex-col items-center text-center group bg-surface p-8 rounded-3xl hover:-translate-y-3 hover:shadow-xl transition-all duration-300" data-aos="fade-up" data-aos-delay="200">
              <div className="w-20 h-20 bg-surface-container-highest rounded-full flex items-center justify-center mb-8 shadow-sm group-hover:bg-primary group-hover:text-on-primary transition-all duration-500">
                <span className="material-symbols-outlined text-3xl">handshake</span>
              </div>
              <h3 className="font-headline text-xl font-bold mb-4">2. Get Matched</h3>
              <p className="text-on-surface-variant leading-relaxed">Our smart algorithm identifies the nearest available volunteers specialized in your required area.</p>
            </div>
            <div className="flex flex-col items-center text-center group bg-surface p-8 rounded-3xl hover:-translate-y-3 hover:shadow-xl transition-all duration-300" data-aos="fade-up" data-aos-delay="300">
              <div className="w-20 h-20 bg-surface-container-highest rounded-full flex items-center justify-center mb-8 shadow-sm group-hover:bg-primary group-hover:text-on-primary transition-all duration-500">
                <span className="material-symbols-outlined text-3xl">volunteer_activism</span>
              </div>
              <h3 className="font-headline text-xl font-bold mb-4">3. Receive Support</h3>
              <p className="text-on-surface-variant leading-relaxed">Verified responders arrive to provide care, supplies, or assistance directly at your location.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-surface scroll-mt-24" id="features">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="mb-12" data-aos="fade-right">
            <h2 className="font-headline text-4xl font-bold text-primary mb-4">Empowering Response</h2>
            <div className="h-1.5 w-24 bg-secondary rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-8 bg-surface-container-highest rounded-3xl p-10 flex flex-col justify-between hover:-translate-y-2 hover:shadow-xl transition-all duration-300" data-aos="zoom-in" data-aos-delay="100">
              <div>
                <span className="material-symbols-outlined text-primary mb-6 text-4xl">psychology</span>
                <h3 className="text-2xl font-bold mb-4">Smart Resource Matching</h3>
                <p className="text-on-surface-variant max-w-md">Our AI-driven system analyzes volunteer proximity, skill sets, and available inventory to optimize every single dispatch.</p>
              </div>
              <div className="mt-8 flex gap-2">
                <span className="bg-surface px-3 py-1 rounded-full text-xs font-medium">AI-Optimization</span>
                <span className="bg-surface px-3 py-1 rounded-full text-xs font-medium">Verified Responders</span>
              </div>
            </div>
            <div className="md:col-span-4 bg-primary text-on-primary rounded-3xl p-10 hover:-translate-y-2 hover:shadow-xl transition-all duration-300" data-aos="zoom-in" data-aos-delay="200">
              <span className="material-symbols-outlined text-primary-fixed mb-6 text-4xl">support_agent</span>
              <h3 className="text-2xl font-bold mb-4">Real-time Coordination</h3>
              <p className="text-on-primary-container">Live tracking and instant messaging between coordination centers and ground teams ensure zero delay.</p>
            </div>
            <div className="md:col-span-4 bg-secondary-container text-on-secondary-container rounded-3xl p-10 hover:-translate-y-2 hover:shadow-xl transition-all duration-300" data-aos="zoom-in" data-aos-delay="300">
              <span className="material-symbols-outlined text-secondary mb-6 text-4xl">dashboard</span>
              <h3 className="text-xl font-bold mb-4">Admin Hub</h3>
              <p className="opacity-80">Full visibility into ongoing operations for NGOs, allowing for data-backed scaling and resource allocation.</p>
            </div>
            <div className="md:col-span-8 bg-surface-container-low rounded-3xl p-10 flex items-center gap-12 hover:-translate-y-2 hover:shadow-xl transition-all duration-300" data-aos="zoom-in" data-aos-delay="400">
              <div className="hidden lg:block w-1/3 aspect-square rounded-2xl overflow-hidden shadow-md">
                <img 
                  alt="Emergency Supplies" 
                  className="w-full h-full object-cover" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuD0gxp3WLQok4dO-77fKcLqy8JlBEUaMb8LeFnfckS4gMgz6d_Vv5mAvQLvUm_UCyZCCVAdpsUApfGVmfrwMiY6cO2dfJPuwYvYwDwhBCPfjNd90ORxcHm_fWnMy6wGMf3pdg0n2w7hqgG03opR3sEdVNnClROHsGb0RLHTLXeTwZAoS3OranKA2QPw0w5DM5h0LSjBXSXm1SB2sccrOtfJziarOIeFPyu48ur1miGFNW2ZDmj1UUEP7t4zfC9yQKyUVwDlSV6Wl_o"
                />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">Emergency Categories</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary">restaurant</span>
                    <span className="text-sm font-semibold">Food &amp; Water</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-error">bloodtype</span>
                    <span className="text-sm font-semibold">Blood Donation</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary">medical_services</span>
                    <span className="text-sm font-semibold">Medical Aid</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-secondary">home</span>
                    <span className="text-sm font-semibold">Shelter</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section className="py-20 bg-surface-container-low scroll-mt-24" id="impact">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-surface p-10 rounded-[2rem] text-center shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300" data-aos="fade-up" data-aos-delay="100">
              <div className="text-5xl font-extrabold text-primary mb-2">12k+</div>
              <div className="text-label-md text-on-surface-variant font-bold uppercase tracking-wider">Requests Handled</div>
            </div>
            <div className="bg-surface p-10 rounded-[2rem] text-center shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300" data-aos="fade-up" data-aos-delay="200">
              <div className="text-5xl font-extrabold text-secondary mb-2">850+</div>
              <div className="text-label-md text-on-surface-variant font-bold uppercase tracking-wider">Active Volunteers</div>
            </div>
            <div className="bg-surface p-10 rounded-[2rem] text-center shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300" data-aos="fade-up" data-aos-delay="300">
              <div className="text-5xl font-extrabold text-primary mb-2">98%</div>
              <div className="text-label-md text-on-surface-variant font-bold uppercase tracking-wider">Response Success</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-surface">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="signature-wash rounded-[3rem] p-12 md:p-20 text-center text-on-primary" data-aos="fade-up" data-aos-duration="1500" data-aos-delay="200">
            <h2 className="font-headline text-4xl md:text-5xl font-bold mb-8">Ready to make a difference?</h2>
            <p className="text-xl mb-12 opacity-90 max-w-2xl mx-auto leading-relaxed">
              Whether you need help or want to lend a hand, the CareConnect network is here to facilitate safe and effective humanitarian response.
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              <Link to="/register?role=volunteer" className="bg-surface text-primary px-10 py-4 rounded-full font-bold hover:bg-surface-container-high transition-all active:scale-95 duration-300 hover:scale-105 hover:shadow-lg">
                Join as Volunteer
              </Link>
              <Link to="/register?role=requester" className="border-2 border-surface text-surface px-10 py-4 rounded-full font-bold hover:bg-surface/10 transition-all active:scale-95 duration-300 hover:scale-105 hover:shadow-lg">
                Request Support Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Footer */}
      <footer className="bg-[#f3f3f7] dark:bg-[#121416] w-full py-20 px-6 md:px-12">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 font-['Inter'] text-sm leading-relaxed" data-aos="fade-up">
          <div className="space-y-6">
            <div className="text-lg font-bold text-[#074469] dark:text-[#97ccf4]">CareConnect</div>
            <p className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60">
              Empowering local communities with digital infrastructure for rapid emergency response and humanitarian aid coordination.
            </p>
            <div className="flex gap-4">
              <span className="material-symbols-outlined text-primary cursor-pointer hover:opacity-70 transition-opacity">public</span>
              <span className="material-symbols-outlined text-primary cursor-pointer hover:opacity-70 transition-opacity">share</span>
              <span className="material-symbols-outlined text-primary cursor-pointer hover:opacity-70 transition-opacity">alternate_email</span>
            </div>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-primary">About CareConnect</h4>
            <ul className="space-y-4">
              <li><a className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60 hover:text-[#2c694f] transition-all" href="#">Mission &amp; Vision</a></li>
              <li><a className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60 hover:text-[#2c694f] transition-all" href="#">Donor Relations</a></li>
              <li><a className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60 hover:text-[#2c694f] transition-all" href="#">Annual Reports</a></li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-primary">Quick Links</h4>
            <ul className="space-y-4">
              <li><a className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60 hover:text-[#2c694f] transition-all" href="#">Privacy Policy</a></li>
              <li><a className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60 hover:text-[#2c694f] transition-all" href="#">Terms of Service</a></li>
              <li><a className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60 hover:text-[#2c694f] transition-all" href="#">Volunteer Portal</a></li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-primary">Contact Info</h4>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-xs">mail</span>
                <span className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60">contact@careconnect.org</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-xs">phone</span>
                <span className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60">+1 (555) HELP-NOW</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="material-symbols-outlined text-xs">emergency_share</span>
                <span className="text-[#191c1e]/60 dark:text-[#e2e2e6]/60 font-semibold text-error">Emergency Contact</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-outline-variant/20 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-on-surface-variant/60">
          <p>© 2026 CareConnect Humanitarian Response. All rights reserved.</p>
          <div className="flex gap-8">
            <a className="hover:underline" href="#">Transparency</a>
            <a className="hover:underline" href="#">Global Reach</a>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Home;
