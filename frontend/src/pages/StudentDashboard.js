import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { 
  BookOpen, 
  BookMarked,
  FileText,
  LogOut,
  ShoppingBag,
  ArrowRight
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function StudentDashboard() {
  const [purchases, setPurchases] = useState([]);
  const [coursesData, setCoursesData] = useState({});
  const [loading, setLoading] = useState(true);
  const { user, logout, getAuthHeader } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchPurchases = async () => {
    try {
      console.log("Fetching purchases...");
      const response = await axios.get(`${API}/purchases`, {
        headers: getAuthHeader()
      });
      console.log("Purchases response:", response.data);
      setPurchases(response.data);

      if (response.data.length > 0) {
        // Fetch course details for each purchase
        const coursePromises = response.data.map(p => 
          axios.get(`${API}/courses/${p.course_id}`).catch(err => {
            console.error(`Failed to fetch course ${p.course_id}:`, err);
            return null;
          })
        );
        const courseResponses = await Promise.all(coursePromises);
        
        const coursesMap = {};
        courseResponses.forEach((res, idx) => {
          if (res && res.data) {
            coursesMap[response.data[idx].course_id] = res.data;
          }
        });
        console.log("Courses map:", coursesMap);
        setCoursesData(coursesMap);
      }
    } catch (error) {
      console.error("Failed to fetch purchases:", error.response || error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/60">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-primary" />
              <span className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>
                NoteMarket
              </span>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link to="/courses">
                <Button variant="ghost" data-testid="student-courses-btn">Browse Courses</Button>
              </Link>
              <Button variant="outline" onClick={handleLogout} data-testid="student-logout-btn">
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-muted/50 py-12 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-2">
            Welcome back, {user?.name?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="text-lg text-muted-foreground">
            Access your purchased courses and study materials.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-12">
        <h2 className="text-2xl md:text-3xl font-medium mb-8">My Courses</h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card border border-border/60 rounded-xl overflow-hidden animate-pulse">
                <div className="h-40 bg-muted"></div>
                <div className="p-6">
                  <div className="h-6 bg-muted rounded mb-3"></div>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : purchases.length === 0 ? (
          <div className="text-center py-16 bg-muted/30 rounded-xl">
            <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No purchases yet</h3>
            <p className="text-muted-foreground mb-6">
              Start learning by purchasing your first course!
            </p>
            <Link to="/courses">
              <Button data-testid="student-browse-courses-btn">
                Browse Courses <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {purchases.map((purchase) => {
              const course = coursesData[purchase.course_id];
              if (!course) return null;
              
              return (
                <Link 
                  key={purchase.id}
                  to={`/courses/${purchase.course_id}`}
                  className="group"
                  data-testid={`purchased-course-${purchase.course_id}`}
                >
                  <div className="bg-card border border-border/60 rounded-xl overflow-hidden hover:border-primary/20 hover:shadow-lg transition-all duration-300">
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={course.thumbnail_url || "https://images.unsplash.com/photo-1616627503062-6c26ed4c73b7?w=400"}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                      <div className="absolute bottom-4 left-4 right-4">
                        <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                          Purchased
                        </span>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                        {course.title}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <BookMarked className="w-4 h-4" />
                          {course.topics_count} topics
                        </span>
                        <span className="flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          {course.notes_count} notes
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}