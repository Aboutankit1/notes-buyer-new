import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { 
  BookOpen, 
  FileText, 
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  Lock,
  CheckCircle2,
  ArrowLeft,
  CreditCard
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CourseDetail() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [topics, setTopics] = useState([]);
  const [notesByTopic, setNotesByTopic] = useState({});
  const [purchased, setPurchased] = useState(false);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const { user, getAuthHeader } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      const [courseRes, topicsRes, notesRes] = await Promise.all([
        axios.get(`${API}/courses/${courseId}`),
        axios.get(`${API}/courses/${courseId}/topics`),
        axios.get(`${API}/courses/${courseId}/notes`)
      ]);

      setCourse(courseRes.data);
      setTopics(topicsRes.data);

      // Group notes by topic
      const groupedNotes = {};
      notesRes.data.forEach(note => {
        if (!groupedNotes[note.topic_id]) {
          groupedNotes[note.topic_id] = [];
        }
        groupedNotes[note.topic_id].push(note);
      });
      setNotesByTopic(groupedNotes);

      // Check if purchased
      if (user) {
        try {
          const purchaseRes = await axios.get(
            `${API}/purchases/check/${courseId}`,
            { headers: getAuthHeader() }
          );
          setPurchased(purchaseRes.data.purchased);
        } catch (e) {
          console.error("Purchase check failed:", e);
        }
      }
    } catch (error) {
      console.error("Failed to fetch course:", error);
      toast.error("Course not found");
      navigate("/courses");
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role === "admin") {
      toast.error("Admins cannot purchase courses");
      return;
    }

    setPurchasing(true);
    try {
      const response = await axios.post(
        `${API}/checkout/create`,
        {
          course_id: courseId,
          origin_url: window.location.origin
        },
        { headers: getAuthHeader() }
      );

      // Redirect to Stripe checkout
      window.location.href = response.data.url;
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to start checkout");
      setPurchasing(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading course...</div>
      </div>
    );
  }

  if (!course) return null;

  const hasAccess = purchased || user?.role === "admin";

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
                <Button variant="ghost" data-testid="detail-courses-btn">All Courses</Button>
              </Link>
              {user ? (
                <Link to={user.role === "admin" ? "/admin" : "/dashboard"}>
                  <Button data-testid="detail-dashboard-btn">Dashboard</Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button data-testid="detail-login-btn">Sign In</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Course Header */}
      <div className="bg-muted/50 py-12 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <Link 
            to="/courses" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
            data-testid="detail-back-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Courses
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 animate-fade-in">
              <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
                {course.title}
              </h1>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                {course.description}
              </p>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  {topics.length} Topics
                </span>
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  {course.notes_count} PDF Notes
                </span>
              </div>
            </div>

            {/* Purchase Card */}
            <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="bg-card border border-border/60 rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sticky top-24">
                <div className="aspect-video rounded-lg overflow-hidden mb-6">
                  <img 
                    src={course.thumbnail_url || "https://images.unsplash.com/photo-1616627503062-6c26ed4c73b7?w=400"}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-4xl font-semibold">${course.price}</span>
                  <span className="text-muted-foreground">one-time</span>
                </div>

                {hasAccess ? (
                  <div className="flex items-center gap-2 bg-accent/50 text-accent-foreground p-4 rounded-lg">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="font-medium">
                      {purchased ? "You own this course" : "Admin access"}
                    </span>
                  </div>
                ) : (
                  <Button 
                    className="w-full h-12 text-base font-medium"
                    onClick={handlePurchase}
                    disabled={purchasing}
                    data-testid="course-purchase-btn"
                  >
                    {purchasing ? (
                      "Processing..."
                    ) : (
                      <>
                        <CreditCard className="w-5 h-5 mr-2" />
                        Purchase Course
                      </>
                    )}
                  </Button>
                )}

                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="font-medium mb-3">This course includes:</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      Lifetime access
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      Downloadable PDFs
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      In-browser viewing
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-12">
        <h2 className="text-2xl md:text-3xl font-medium mb-8">Course Content</h2>
        
        {topics.length === 0 ? (
          <div className="text-center py-12 bg-muted/30 rounded-xl">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No topics yet. Check back soon!</p>
          </div>
        ) : (
          <Accordion type="multiple" className="space-y-4">
            {topics.map((topic, index) => (
              <AccordionItem 
                key={topic.id} 
                value={topic.id}
                className="bg-card border border-border/60 rounded-xl overflow-hidden px-0"
                data-testid={`topic-accordion-${topic.id}`}
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-muted/50">
                  <div className="flex items-center gap-4 text-left">
                    <span className="text-2xl font-light text-primary/30">{String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <h3 className="font-semibold">{topic.title}</h3>
                      {topic.description && (
                        <p className="text-sm text-muted-foreground">{topic.description}</p>
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4">
                  {notesByTopic[topic.id]?.length > 0 ? (
                    <div className="space-y-2 ml-14">
                      {notesByTopic[topic.id].map((note) => (
                        <div 
                          key={note.id}
                          className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                          data-testid={`note-item-${note.id}`}
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-primary" />
                            <div>
                              <p className="font-medium text-sm">{note.title}</p>
                              <p className="text-xs text-muted-foreground">{formatFileSize(note.file_size)}</p>
                            </div>
                          </div>
                          
                          {hasAccess ? (
                            <div className="flex items-center gap-2">
                              <Link to={`/view/${note.id}`}>
                                <Button variant="ghost" size="sm" data-testid={`view-note-${note.id}`}>
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                              </Link>
                            </div>
                          ) : (
                            <Lock className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground ml-14">No notes in this topic yet.</p>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </div>
  );
}
