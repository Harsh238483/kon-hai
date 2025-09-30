import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface AdmissionPageContent {
  id?: string;
  title: string;
  subtitle: string;
  description: string;
  requirements: string;
  process_steps: string[];
  contact_info: string;
  updated_at?: string;
}

export default function AdmissionPage() {
  const [content, setContent] = useState<AdmissionPageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch admission page content from Supabase
  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('admission_page')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(1);
          
        if (error) throw error;
        
        if (data && data.length > 0) {
          // Convert process_steps to array if it's stored as a string
          const processSteps = Array.isArray(data[0].process_steps) 
            ? data[0].process_steps 
            : JSON.parse(data[0].process_steps || '["","",""]');
            
          setContent({
            ...data[0],
            process_steps: processSteps
          });
        } else {
          // Set default content if none exists
          setContent({
            title: "Admission Information",
            subtitle: "Join Our School Family",
            description: "We welcome students who are eager to learn and grow in our supportive environment.",
            requirements: "• Birth Certificate\n• Previous School Records\n• Passport Photos\n• Completed Application Form",
            process_steps: [
              "Submit application form with required documents",
              "Attend entrance assessment",
              "Interview with school administration",
              "Receive admission decision"
            ],
            contact_info: "For more information, please contact our Admission Office:\nPhone: (123) 456-7890\nEmail: admissions@schoolmasters.edu"
          });
        }
      } catch (err) {
        console.error('Error fetching admission page content:', err);
        setError("Failed to load admission information. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-center">
          <p className="text-muted-foreground">Loading admission information...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-500 max-w-md mx-auto p-4">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!content) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-2">
            {content.title}
          </h1>
          <p className="text-xl text-muted-foreground">
            {content.subtitle}
          </p>
        </div>

        {/* Description */}
        <div className="bg-card border border-border rounded-lg p-6 mb-8 shadow-sm">
          <div className="prose max-w-none">
            <p className="whitespace-pre-line">{content.description}</p>
          </div>
        </div>

        {/* Requirements */}
        <div className="mb-8">
          <h2 className="text-2xl font-heading font-semibold mb-4 text-foreground">
            Admission Requirements
          </h2>
          <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
            <div className="prose max-w-none">
              <pre className="whitespace-pre-line font-sans">{content.requirements}</pre>
            </div>
          </div>
        </div>

        {/* Process Steps */}
        <div className="mb-8">
          <h2 className="text-2xl font-heading font-semibold mb-4 text-foreground">
            Admission Process
          </h2>
          <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
            <ol className="space-y-4">
              {content.process_steps.filter(step => step.trim() !== '').map((step, index) => (
                <li key={index} className="flex items-start">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-royal text-white text-xs font-medium mr-3 mt-0.5">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Contact Information */}
        <div className="mb-8">
          <h2 className="text-2xl font-heading font-semibold mb-4 text-foreground">
            Contact Us
          </h2>
          <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
            <div className="prose max-w-none">
              <pre className="whitespace-pre-line font-sans">{content.contact_info}</pre>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div className="text-center mt-12">
          <a 
            href="#" 
            className="inline-block px-6 py-3 rounded-md bg-gradient-to-r from-royal to-gold text-white font-medium hover:opacity-90 transition-opacity"
          >
            Apply Now
          </a>
        </div>
      </div>
    </div>
  );
}