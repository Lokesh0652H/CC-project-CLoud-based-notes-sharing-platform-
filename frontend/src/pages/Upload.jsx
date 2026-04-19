import { useState, useRef, useCallback } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { UploadCloud, FileType, CheckCircle, X, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AWS_CONFIG } from '../config/aws.config';
import { motion, AnimatePresence } from 'framer-motion';

const Upload = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFile = (selectedFile) => {
    setFile(selectedFile);
    if (!title) setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));
    setError('');
  };

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [title]);

  const removeFile = () => {
    setFile(null);
    setTitle('');
  };

  const getHeaders = async () => {
    try {
      const session = await fetchAuthSession();
      return {
        'Authorization': `Bearer ${session.tokens?.idToken?.toString()}`,
        'Content-Type': 'application/json'
      };
    } catch {
      return { 'Content-Type': 'application/json' };
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please select a file to upload');

    setLoading(true);
    setError('');
    setUploadProgress(0);

    // Simulate progress bar conceptually since fetch doesn't have native upload progress easily without XHR/Axios, but this is a mock showcase
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) return prev;
        return prev + 10;
      });
    }, 200);

    try {
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const headers = await getHeaders();
        const urlResponse = await fetch(`${AWS_CONFIG.API.baseUrl}/notes/presign`, {
          method: 'POST', headers,
          body: JSON.stringify({ filename: file.name, fileType: file.type || 'application/octet-stream', title, subject })
        });
        if (!urlResponse.ok) {
          const errText = await urlResponse.text();
          throw new Error(`Failed to get upload URL. [${urlResponse.status}]: ${errText}`);
        }
        const { uploadUrl, userId } = await urlResponse.json();

        const s3Response = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': file.type || 'application/octet-stream'
          },
          body: file
        });
        if (!s3Response.ok) {
          const errText = await s3Response.text();
          throw new Error(`S3 Error [${s3Response.status}]: ${errText}`);
        }
      } else {
        await new Promise(resolve => setTimeout(resolve, 1500));
        let fileDataUrl = '#';
        if (file.size < 2 * 1024 * 1024) {
          try {
            fileDataUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result);
              reader.readAsDataURL(file);
            });
          } catch (e) {
            console.log("Could not convert to base64");
          }
        } else {
          fileDataUrl = URL.createObjectURL(file);
        }

        const newMockNote = {
          noteId: Date.now().toString(), title: title || file.name, subject: subject || 'General', isFavorite: false, uploadTimestamp: Date.now(), fileUrl: fileDataUrl
        };
        const currentMocks = JSON.parse(localStorage.getItem('mockNotes') || '[]');
        localStorage.setItem('mockNotes', JSON.stringify([newMockNote, ...currentMocks]));
      }

      clearInterval(progressInterval);
      setUploadProgress(100);
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
      
    } catch (err) {
      clearInterval(progressInterval);
      console.error(err);
      setError(err.message || 'Upload failed');
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-6 flex flex-col items-center justify-center h-full min-h-[80vh]">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent inline-block">Secure Upload</h1>
          <p className="text-muted-foreground mt-2">Deploy your knowledge payload to the encrypted cloud vault.</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-8 md:p-10 rounded-3xl relative overflow-hidden"
        >
          {/* Subtle background glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>

          <AnimatePresence mode="wait">
            {success ? (
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                className="flex flex-col items-center text-center py-12"
              >
                <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle size={48} className="text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Upload Verified!</h3>
                <p className="text-muted-foreground mb-6">Your note has been securely stored and indexed.</p>
                <div className="flex items-center gap-2 text-xs font-semibold text-primary/80 bg-primary/10 px-4 py-2 rounded-full">
                  <ShieldCheck size={14} /> ENCRYPTED PAYLOAD
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" exit={{ opacity: 0, scale: 0.95 }} onSubmit={handleUpload} className="flex flex-col gap-6">
                
                {error && <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">{error}</div>}

                {/* Drag and Drop Zone */}
                <div 
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  onClick={() => !file && fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center transition-all duration-300 ${isDragging ? 'border-primary bg-primary/5 scale-[1.02]' : file ? 'border-primary/50 bg-secondary/30' : 'border-border hover:border-primary/50 hover:bg-white/5 cursor-pointer'}`}
                >
                  <input type="file" ref={fileInputRef} onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} className="hidden" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.txt" />
                  
                  {file ? (
                    <div className="flex flex-col items-center w-full relative group">
                      <button type="button" onClick={(e) => { e.stopPropagation(); removeFile(); }} className="absolute -top-6 -right-6 p-2 bg-destructive/10 text-destructive rounded-full hover:bg-destructive hover:text-white transition-colors">
                        <X size={16} />
                      </button>
                      <FileType size={48} className="text-primary mb-4" />
                      <p className="text-foreground font-semibold truncate w-full px-4">{file.name}</p>
                      <p className="text-muted-foreground text-sm mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center pointer-events-none">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 shadow-lg shadow-primary/20">
                        <UploadCloud size={32} />
                      </div>
                      <p className="text-foreground font-semibold text-lg mb-1">Drag & Drop file to upload</p>
                      <p className="text-muted-foreground text-sm mb-4">or click to browse from your device</p>
                      <div className="text-xs font-medium px-3 py-1 bg-secondary rounded-md text-secondary-foreground">PDF, JPEG, PNG, DOCX up to 10MB</div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-muted-foreground">Document Title</label>
                    <input type="text" className="bg-secondary/50 border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium" placeholder="E.g. Advanced Calculus Ch. 4" value={title} onChange={(e) => setTitle(e.target.value)} required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-muted-foreground">Subject / Tag</label>
                    <input type="text" className="bg-secondary/50 border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium" placeholder="E.g. Mathematics" value={subject} onChange={(e) => setSubject(e.target.value)} required />
                  </div>
                </div>

                <div className="mt-4 relative">
                  <button type="submit" disabled={loading || !file} className="w-full py-4 rounded-xl bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-bold shadow-lg shadow-primary/25 transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden relative">
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      {loading ? 'Transmitting...' : 'Upload Configuration'}
                    </span>
                    {loading && (
                      <div className="absolute top-0 left-0 h-full bg-white/20 transition-all duration-200" style={{ width: `${uploadProgress}%` }}></div>
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Upload;
