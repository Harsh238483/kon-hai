import { useState, useEffect } from "react";
import { Save, Edit, Trash, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/lib/supabase";

interface PrincipalRemark {
  id: string;
  title: string;
  content: string;
  student_id?: string;
  student_name?: string;
  is_public: boolean;
  created_at: string;
}

const PrincipalRemarksManager = () => {
  const [remarks, setRemarks] = useState<PrincipalRemark[]>([]);
  const [students, setStudents] = useState<{id: string, name: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentRemark, setCurrentRemark] = useState<Partial<PrincipalRemark>>({
    title: "",
    content: "",
    student_id: "",
    is_public: false
  });

  // Fetch remarks and students from Supabase
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch remarks
      const { data: remarksData, error: remarksError } = await supabase
        .from('principal_remarks')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (remarksError) throw remarksError;
      
      // Fetch students for dropdown
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('id, name')
        .order('name', { ascending: true });
        
      if (studentsError) throw studentsError;
      
      setRemarks(remarksData || []);
      setStudents(studentsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setMessage("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter remarks based on search query
  const filteredRemarks = remarks.filter(remark => 
    remark.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    remark.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (remark.student_name && remark.student_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Create new remark
  const createRemark = async () => {
    try {
      if (!currentRemark.title || !currentRemark.content) {
        setMessage("Title and content are required");
        return;
      }

      // Find student name if student_id is provided
      let student_name = "";
      if (currentRemark.student_id) {
        const student = students.find(s => s.id === currentRemark.student_id);
        student_name = student ? student.name : "";
      }

      const { data, error } = await supabase
        .from('principal_remarks')
        .insert([{
          title: currentRemark.title,
          content: currentRemark.content,
          student_id: currentRemark.student_id || null,
          student_name: student_name || null,
          is_public: currentRemark.is_public || false
        }])
        .select();

      if (error) throw error;
      
      setMessage("Remark created successfully!");
      setIsCreating(false);
      setCurrentRemark({
        title: "",
        content: "",
        student_id: "",
        is_public: false
      });
      fetchData();
    } catch (error) {
      console.error('Error creating remark:', error);
      setMessage("Failed to create remark. Please try again.");
    }
  };

  // Update existing remark
  const updateRemark = async () => {
    try {
      if (!currentRemark.id || !currentRemark.title || !currentRemark.content) {
        setMessage("ID, title, and content are required");
        return;
      }

      // Find student name if student_id is provided
      let student_name = "";
      if (currentRemark.student_id) {
        const student = students.find(s => s.id === currentRemark.student_id);
        student_name = student ? student.name : "";
      }

      const { error } = await supabase
        .from('principal_remarks')
        .update({
          title: currentRemark.title,
          content: currentRemark.content,
          student_id: currentRemark.student_id || null,
          student_name: student_name || null,
          is_public: currentRemark.is_public || false
        })
        .eq('id', currentRemark.id);

      if (error) throw error;
      
      setMessage("Remark updated successfully!");
      setIsEditing(false);
      setCurrentRemark({
        title: "",
        content: "",
        student_id: "",
        is_public: false
      });
      fetchData();
    } catch (error) {
      console.error('Error updating remark:', error);
      setMessage("Failed to update remark. Please try again.");
    }
  };

  // Delete remark
  const deleteRemark = async (id: string) => {
    if (!confirm("Are you sure you want to delete this remark?")) return;
    
    try {
      const { error } = await supabase
        .from('principal_remarks')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setMessage("Remark deleted successfully!");
      fetchData();
    } catch (error) {
      console.error('Error deleting remark:', error);
      setMessage("Failed to delete remark. Please try again.");
    }
  };

  // Edit remark
  const editRemark = (remark: PrincipalRemark) => {
    setCurrentRemark(remark);
    setIsEditing(true);
    setIsCreating(false);
  };

  return (
    <div className="space-y-6 min-h-screen bg-background text-foreground p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl sm:text-2xl font-heading font-bold text-foreground">Principal Remarks Manager</h2>
          <p className="text-sm sm:text-base text-muted-foreground">Create and manage principal remarks for students</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
          <Button
            onClick={() => {
              setIsCreating(true);
              setIsEditing(false);
              setCurrentRemark({
                title: "",
                content: "",
                student_id: "",
                is_public: false
              });
            }}
            className="w-full sm:w-auto bg-gradient-to-r from-royal to-gold text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create New Remark
          </Button>
        </div>
      </div>

      {/* Success Message */}
      {message && (
        <Alert>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search remarks by title, content, or student name..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Create/Edit Form */}
      {(isCreating || isEditing) && (
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">
            {isCreating ? "Create New Remark" : "Edit Remark"}
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title*</label>
              <Input
                value={currentRemark.title}
                onChange={(e) => setCurrentRemark({...currentRemark, title: e.target.value})}
                placeholder="Remark Title"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Student (Optional)</label>
              <select
                value={currentRemark.student_id || ""}
                onChange={(e) => setCurrentRemark({...currentRemark, student_id: e.target.value || undefined})}
                className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground"
              >
                <option value="">-- General Remark (No specific student) --</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>{student.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Content*</label>
              <Textarea
                value={currentRemark.content}
                onChange={(e) => setCurrentRemark({...currentRemark, content: e.target.value})}
                placeholder="Remark Content"
                rows={5}
                required
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_public"
                checked={currentRemark.is_public || false}
                onChange={(e) => setCurrentRemark({...currentRemark, is_public: e.target.checked})}
                className="mr-2"
              />
              <label htmlFor="is_public" className="text-sm font-medium">
                Make this remark public (visible to all students)
              </label>
            </div>
          </div>
          <div className="flex justify-end space-x-3 mt-6">
            <Button
              variant="outline"
              onClick={() => {
                setIsCreating(false);
                setIsEditing(false);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={isCreating ? createRemark : updateRemark}
              className="bg-gradient-to-r from-royal to-gold text-white"
            >
              <Save className="h-4 w-4 mr-2" />
              {isCreating ? "Create Remark" : "Update Remark"}
            </Button>
          </div>
        </div>
      )}

      {/* Remarks List */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Title</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Student</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Visibility</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Date</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                    Loading remarks...
                  </td>
                </tr>
              ) : filteredRemarks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                    {searchQuery ? "No remarks match your search" : "No remarks found. Create your first remark!"}
                  </td>
                </tr>
              ) : (
                filteredRemarks.map((remark) => (
                  <tr key={remark.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 text-sm">{remark.title}</td>
                    <td className="px-4 py-3 text-sm">{remark.student_name || "General"}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        remark.is_public ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {remark.is_public ? 'Public' : 'Student Only'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(remark.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => editRemark(remark)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteRemark(remark.id)}
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PrincipalRemarksManager;