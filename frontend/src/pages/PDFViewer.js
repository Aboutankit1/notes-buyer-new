import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { 
  BookOpen, 
  ArrowLeft, 
  Download, 
  Maximize2,
  Minimize2,
  FileText
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PDFViewer() {
  const { noteId } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const { getAuthHeader, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchNote();
  }, [noteId]);

  const fetchNote = async () => {
    try {
      // Get note details from the backend
      const response = await axios.get(`${API}/notes/${noteId}/view`, {
        headers: getAuthHeader(),
        responseType: 'blob'
      });
      
      // Create object URL for the PDF
      const pdfUrl = URL.createObjectURL(response.data);
      setNote({ id: noteId, pdfUrl });
    } catch (error) {
      console.error("Failed to load PDF:", error);
      if (error.response?.status === 403) {
        toast.error("You need to purchase this course first");
        navigate("/courses");
      } else {
        toast.error("Failed to load PDF");
        navigate(-1);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await axios.get(`${API}/notes/${noteId}/download`, {
        headers: getAuthHeader(),
        responseType: 'blob'
      });
      
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `note-${noteId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success("Download started!");
    } catch (error) {
      toast.error("Download failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading PDF...</div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-background ${fullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Toolbar */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border/60">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              {!fullscreen && (
                <Link to="/" className="flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-primary" />
                  <span className="font-semibold hidden sm:inline" style={{ fontFamily: 'Playfair Display, serif' }}>
                    NoteMarket
                  </span>
                </Link>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate(-1)}
                data-testid="viewer-back-btn"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleDownload}
                data-testid="viewer-download-btn"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setFullscreen(!fullscreen)}
                data-testid="viewer-fullscreen-btn"
              >
                {fullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Content */}
      <div className={`pdf-viewer-container ${fullscreen ? 'h-[calc(100vh-64px)]' : ''}`}>
        {note?.pdfUrl ? (
          <iframe
            src={note.pdfUrl}
            title="PDF Viewer"
            className="w-full h-full border-0"
            data-testid="pdf-iframe"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <FileText className="w-16 h-16 mb-4" />
            <p>Unable to load PDF</p>
          </div>
        )}
      </div>
    </div>
  );
}
