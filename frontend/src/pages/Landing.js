import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { 
  BookOpen, 
  FileText, 
  CreditCard, 
  Download, 
  ArrowRight,
  CheckCircle2,
  Star
} from "lucide-react";

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (user) {
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } else {
      navigate("/register");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/60">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-primary" />
              <span className="text-xl font-semibold text-foreground" style={{ fontFamily: 'Playfair Display, serif' }}>
                NoteMarket
              </span>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link to="/courses">
                <Button variant="ghost" data-testid="nav-courses-btn">Browse Courses</Button>
              </Link>
              {user ? (
                <Link to={user.role === "admin" ? "/admin" : "/dashboard"}>
                  <Button data-testid="nav-dashboard-btn">Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" data-testid="nav-login-btn">Sign In</Button>
                  </Link>
                  <Link to="/register">
                    <Button data-testid="nav-register-btn">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-24 md:pb-32 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="animate-fade-in">
              <span className="text-sm text-muted-foreground tracking-wide uppercase mb-4 block">
                Premium Study Notes
              </span>
              <h1 className="text-5xl md:text-6xl font-medium tracking-tight leading-[1.1] mb-6">
                Your Gateway to<br />
                <span className="text-primary italic">Academic Excellence</span>
              </h1>
              <p className="text-lg leading-relaxed text-muted-foreground mb-8 max-w-lg">
                Access curated PDF notes organized by topic. Learn from the best, 
                study smarter, and achieve your academic goals.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  className="px-8 py-6 text-base font-medium transition-all hover:-translate-y-0.5 shadow-sm"
                  onClick={handleGetStarted}
                  data-testid="hero-get-started-btn"
                >
                  Get Started <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <Link to="/courses">
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="px-8 py-6 text-base font-medium border-2 border-primary/10 bg-transparent hover:bg-secondary/50"
                    data-testid="hero-browse-btn"
                  >
                    Browse Courses
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="relative animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="relative rounded-2xl overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
                <img 
                  src="https://images.unsplash.com/photo-1673528076919-a69be48560c6?crop=entropy&cs=srgb&fm=jpg&w=800&q=80" 
                  alt="Student studying"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent opacity-30"></div>
              </div>
              {/* Floating card */}
              <div className="absolute -bottom-6 -left-6 bg-card p-4 rounded-xl shadow-lg border border-border/60 animate-slide-in" style={{ animationDelay: '0.4s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Star className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Trusted by</p>
                    <p className="text-2xl font-semibold text-primary">10,000+</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm text-muted-foreground tracking-wide uppercase mb-4 block">
              Why Choose Us
            </span>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
              Everything You Need to <span className="italic text-primary">Succeed</span>
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {[
              {
                icon: FileText,
                title: "Organized Notes",
                description: "PDF notes neatly organized by course and topic for easy navigation."
              },
              {
                icon: CreditCard,
                title: "Secure Payments",
                description: "Purchase courses securely with Stripe. One-time payment, lifetime access."
              },
              {
                icon: Download,
                title: "View & Download",
                description: "View notes online or download them for offline study sessions."
              }
            ].map((feature, index) => (
              <div 
                key={index}
                className="bg-card border border-border/60 rounded-xl p-8 hover:border-primary/20 hover:shadow-lg transition-all duration-300 group cursor-pointer"
                data-testid={`feature-card-${index}`}
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-sm text-muted-foreground tracking-wide uppercase mb-4 block">
                How It Works
              </span>
              <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-8">
                Start Learning in<br />
                <span className="italic text-primary">3 Simple Steps</span>
              </h2>
              
              <div className="space-y-6">
                {[
                  { step: "01", title: "Browse Courses", desc: "Explore our catalog of curated courses and notes." },
                  { step: "02", title: "Purchase Access", desc: "Securely purchase with Stripe. Instant access granted." },
                  { step: "03", title: "Study & Excel", desc: "View online or download PDFs. Learn at your pace." }
                ].map((item, index) => (
                  <div key={index} className="flex gap-4 items-start">
                    <span className="text-4xl font-light text-primary/30">{item.step}</span>
                    <div>
                      <h4 className="text-lg font-semibold mb-1">{item.title}</h4>
                      <p className="text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-694848983652-3844afd97fd9?crop=entropy&cs=srgb&fm=jpg&w=600&q=80" 
                alt="Study materials"
                className="rounded-2xl shadow-lg w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of students who are already using NoteMarket to excel in their studies.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              size="lg" 
              variant="secondary"
              className="px-8 py-6 text-base font-medium"
              onClick={handleGetStarted}
              data-testid="cta-get-started-btn"
            >
              Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 md:px-12 lg:px-24 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>NoteMarket</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 NoteMarket. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
