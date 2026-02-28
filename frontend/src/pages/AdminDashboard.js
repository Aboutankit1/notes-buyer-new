import { useState, useEffect } from "react";
import { Link, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { toast } from "sonner";
import { 
  BookOpen, 
  LayoutDashboard,
  BookMarked,
  FileText,
  DollarSign,
  Users,
  Plus,
  Trash2,
  Upload,
  LogOut,
  Menu,
  X
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Admin Dashboard Overview
function DashboardOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { getAuthHeader } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/admin/stats`, {
        headers: getAuthHeader()
      });
      setStats(response.data);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: "Total Courses", value: stats?.courses_count || 0, icon: BookMarked, color: "text-blue-500" },
    { label: "Total Topics", value: stats?.topics_count || 0, icon: FileText, color: "text-green-500" },
    { label: "Total Notes", value: stats?.notes_count || 0, icon: FileText, color: "text-purple-500" },
    { label: "Total Sales", value: `$${stats?.total_sales || 0}`, icon: DollarSign, color: "text-yellow-500" },
    { label: "Students", value: stats?.total_students || 0, icon: Users, color: "text-pink-500" },
    { label: "Purchases", value: stats?.total_purchases || 0, icon: DollarSign, color: "text-primary" },
  ];

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl font-medium mb-8">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
        {statCards.map((stat, index) => (
          <div 
            key={index}
            className="bg-card border border-border/60 rounded-xl p-6 hover:shadow-lg transition-all"
            data-testid={`stat-card-${index}`}
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
            <p className="text-3xl font-semibold mb-1">{loading ? "..." : stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Courses Management
function CoursesManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: "", description: "", price: "" });
  const { getAuthHeader } = useAuth();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API}/admin/courses`, {
        headers: getAuthHeader()
      });
      setCourses(response.data);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async () => {
    if (!newCourse.title || !newCourse.description || !newCourse.price) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      await axios.post(`${API}/courses`, {
        title: newCourse.title,
        description: newCourse.description,
        price: parseFloat(newCourse.price)
      }, { headers: getAuthHeader() });
      
      toast.success("Course created!");
      setDialogOpen(false);
      setNewCourse({ title: "", description: "", price: "" });
      fetchCourses();
    } catch (error) {
      toast.error("Failed to create course");
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm("Delete this course and all its content?")) return;
    
    try {
      await axios.delete(`${API}/courses/${courseId}`, {
        headers: getAuthHeader()
      });
      toast.success("Course deleted");
      fetchCourses();
    } catch (error) {
      toast.error("Failed to delete course");
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-medium">Manage Courses</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="create-course-btn">
              <Plus className="w-4 h-4 mr-2" />
              New Course
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Course</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label>Title</Label>
                <Input 
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({...newCourse, title: e.target.value})}
                  placeholder="Course title"
                  data-testid="course-title-input"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea 
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({...newCourse, description: e.target.value})}
                  placeholder="Course description"
                  data-testid="course-description-input"
                />
              </div>
              <div>
                <Label>Price (USD)</Label>
                <Input 
                  type="number"
                  step="0.01"
                  value={newCourse.price}
                  onChange={(e) => setNewCourse({...newCourse, price: e.target.value})}
                  placeholder="29.99"
                  data-testid="course-price-input"
                />
              </div>
              <Button className="w-full" onClick={handleCreateCourse} data-testid="course-submit-btn">
                Create Course
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : courses.length === 0 ? (
        <div className="text-center py-12 bg-muted/30 rounded-xl">
          <BookMarked className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No courses yet. Create your first course!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <div 
              key={course.id}
              className="bg-card border border-border/60 rounded-xl p-6 flex items-center justify-between hover:shadow-md transition-all"
              data-testid={`admin-course-${course.id}`}
            >
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-1">{course.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-1 mb-2">{course.description}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>${course.price}</span>
                  <span>{course.topics_count} topics</span>
                  <span>{course.notes_count} notes</span>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon"
                className="text-destructive hover:text-destructive"
                onClick={() => handleDeleteCourse(course.id)}
                data-testid={`delete-course-${course.id}`}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Topics & Notes Management
function ContentManagement() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topicDialogOpen, setTopicDialogOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [newTopic, setNewTopic] = useState({ title: "", description: "" });
  const [newNote, setNewNote] = useState({ title: "", topicId: "", file: null });
  const [uploading, setUploading] = useState(false);
  const { getAuthHeader } = useAuth();

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchTopics(selectedCourse);
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API}/admin/courses`, {
        headers: getAuthHeader()
      });
      setCourses(response.data);
      if (response.data.length > 0) {
        setSelectedCourse(response.data[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopics = async (courseId) => {
    try {
      const [topicsRes, notesRes] = await Promise.all([
        axios.get(`${API}/courses/${courseId}/topics`),
        axios.get(`${API}/courses/${courseId}/notes`)
      ]);
      
      // Attach notes to topics
      const topicsWithNotes = topicsRes.data.map(topic => ({
        ...topic,
        notes: notesRes.data.filter(note => note.topic_id === topic.id)
      }));
      
      setTopics(topicsWithNotes);
    } catch (error) {
      console.error("Failed to fetch topics:", error);
    }
  };

  const handleCreateTopic = async () => {
    if (!newTopic.title) {
      toast.error("Topic title is required");
      return;
    }

    try {
      await axios.post(`${API}/topics`, {
        title: newTopic.title,
        description: newTopic.description,
        course_id: selectedCourse
      }, { headers: getAuthHeader() });
      
      toast.success("Topic created!");
      setTopicDialogOpen(false);
      setNewTopic({ title: "", description: "" });
      fetchTopics(selectedCourse);
    } catch (error) {
      toast.error("Failed to create topic");
    }
  };

  const handleUploadNote = async () => {
    if (!newNote.title || !newNote.topicId || !newNote.file) {
      toast.error("Please fill all fields and select a file");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", newNote.file);
    formData.append("title", newNote.title);
    formData.append("topic_id", newNote.topicId);
    formData.append("course_id", selectedCourse);

    try {
      await axios.post(`${API}/notes/upload`, formData, {
        headers: {
          ...getAuthHeader(),
          "Content-Type": "multipart/form-data"
        }
      });
      
      toast.success("Note uploaded!");
      setNoteDialogOpen(false);
      setNewNote({ title: "", topicId: "", file: null });
      fetchTopics(selectedCourse);
    } catch (error) {
      toast.error("Failed to upload note");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteTopic = async (topicId) => {
    if (!window.confirm("Delete this topic and all its notes?")) return;
    
    try {
      await axios.delete(`${API}/topics/${topicId}`, {
        headers: getAuthHeader()
      });
      toast.success("Topic deleted");
      fetchTopics(selectedCourse);
    } catch (error) {
      toast.error("Failed to delete topic");
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Delete this note?")) return;
    
    try {
      await axios.delete(`${API}/notes/${noteId}`, {
        headers: getAuthHeader()
      });
      toast.success("Note deleted");
      fetchTopics(selectedCourse);
    } catch (error) {
      toast.error("Failed to delete note");
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <h1 className="text-3xl font-medium">Topics & Notes</h1>
        <div className="flex items-center gap-3">
          <Select value={selectedCourse || ""} onValueChange={setSelectedCourse}>
            <SelectTrigger className="w-[200px]" data-testid="course-select">
              <SelectValue placeholder="Select course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Dialog open={topicDialogOpen} onOpenChange={setTopicDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={!selectedCourse} data-testid="add-topic-btn">
                <Plus className="w-4 h-4 mr-2" />
                Topic
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Topic</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Title</Label>
                  <Input 
                    value={newTopic.title}
                    onChange={(e) => setNewTopic({...newTopic, title: e.target.value})}
                    placeholder="Topic title"
                    data-testid="topic-title-input"
                  />
                </div>
                <div>
                  <Label>Description (optional)</Label>
                  <Textarea 
                    value={newTopic.description}
                    onChange={(e) => setNewTopic({...newTopic, description: e.target.value})}
                    placeholder="Brief description"
                    data-testid="topic-description-input"
                  />
                </div>
                <Button className="w-full" onClick={handleCreateTopic} data-testid="topic-submit-btn">
                  Create Topic
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={!selectedCourse || topics.length === 0} data-testid="upload-note-btn">
                <Upload className="w-4 h-4 mr-2" />
                Upload PDF
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload PDF Note</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Title</Label>
                  <Input 
                    value={newNote.title}
                    onChange={(e) => setNewNote({...newNote, title: e.target.value})}
                    placeholder="Note title"
                    data-testid="note-title-input"
                  />
                </div>
                <div>
                  <Label>Topic</Label>
                  <Select 
                    value={newNote.topicId} 
                    onValueChange={(v) => setNewNote({...newNote, topicId: v})}
                  >
                    <SelectTrigger data-testid="note-topic-select">
                      <SelectValue placeholder="Select topic" />
                    </SelectTrigger>
                    <SelectContent>
                      {topics.map((topic) => (
                        <SelectItem key={topic.id} value={topic.id}>
                          {topic.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>PDF File</Label>
                  <Input 
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setNewNote({...newNote, file: e.target.files[0]})}
                    className="cursor-pointer"
                    data-testid="note-file-input"
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleUploadNote}
                  disabled={uploading}
                  data-testid="note-submit-btn"
                >
                  {uploading ? "Uploading..." : "Upload Note"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {!selectedCourse ? (
        <div className="text-center py-12 bg-muted/30 rounded-xl">
          <BookMarked className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Create a course first to add topics and notes.</p>
        </div>
      ) : topics.length === 0 ? (
        <div className="text-center py-12 bg-muted/30 rounded-xl">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No topics yet. Add your first topic!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {topics.map((topic) => (
            <div 
              key={topic.id}
              className="bg-card border border-border/60 rounded-xl overflow-hidden"
              data-testid={`admin-topic-${topic.id}`}
            >
              <div className="p-6 flex items-center justify-between border-b border-border/60">
                <div>
                  <h3 className="text-lg font-semibold">{topic.title}</h3>
                  {topic.description && (
                    <p className="text-sm text-muted-foreground">{topic.description}</p>
                  )}
                </div>
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleDeleteTopic(topic.id)}
                  data-testid={`delete-topic-${topic.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="p-4 bg-muted/20">
                {topic.notes?.length > 0 ? (
                  <div className="space-y-2">
                    {topic.notes.map((note) => (
                      <div 
                        key={note.id}
                        className="flex items-center justify-between p-3 bg-background rounded-lg"
                        data-testid={`admin-note-${note.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-primary" />
                          <span className="font-medium text-sm">{note.title}</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDeleteNote(note.id)}
                          data-testid={`delete-note-${note.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-2">
                    No notes in this topic
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Main Admin Dashboard
export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = [
    { path: "/admin", label: "Overview", icon: LayoutDashboard },
    { path: "/admin/courses", label: "Courses", icon: BookMarked },
    { path: "/admin/content", label: "Topics & Notes", icon: FileText },
  ];

  const isActive = (path) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile header */}
      <div className="lg:hidden sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/60">
        <div className="flex items-center justify-between px-4 h-16">
          <Link to="/" className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>NoteMarket</span>
          </Link>
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <aside className={`
          fixed lg:sticky top-0 left-0 z-40 h-screen w-[280px] bg-card border-r border-border/60
          transform transition-transform lg:transform-none
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-border/60 hidden lg:block">
              <Link to="/" className="flex items-center gap-2">
                <BookOpen className="w-8 h-8 text-primary" />
                <span className="text-xl font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>
                  NoteMarket
                </span>
              </Link>
            </div>

            <div className="p-4 border-b border-border/60 lg:hidden">
              <p className="text-sm text-muted-foreground">Signed in as</p>
              <p className="font-medium truncate">{user?.name}</p>
            </div>

            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive(item.path)
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="p-4 border-t border-border/60">
              <div className="hidden lg:block mb-4">
                <p className="text-sm text-muted-foreground">Signed in as</p>
                <p className="font-medium truncate">{user?.name}</p>
              </div>
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={handleLogout}
                data-testid="admin-logout-btn"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <main className="p-6 md:p-12 min-h-screen">
          <Routes>
            <Route index element={<DashboardOverview />} />
            <Route path="courses" element={<CoursesManagement />} />
            <Route path="content" element={<ContentManagement />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
