import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Award, BookOpen, Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";

interface TopScorer {
  id: string;
  student_id: string;
  student_name: string;
  class: string;
  score: number;
  subject: string;
  achievement_date: string;
  details: string;
  image_url?: string;
}

export default function TopScorerDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [scorer, setScorer] = useState<TopScorer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTopScorerDetails = async () => {
      try {
        setLoading(true);
        
        // First try to get from top_scorer_details table
        const { data: detailsData, error: detailsError } = await supabase
          .from('top_scorer_details')
          .select('*')
          .eq('student_id', id)
          .single();
          
        if (detailsError && detailsError.code !== 'PGRST116') {
          // PGRST116 is "no rows returned" error, which we handle below
          throw detailsError;
        }
        
        // If we found detailed data, use it
        if (detailsData) {
          setScorer(detailsData);
          setLoading(false);
          return;
        }
        
        // Otherwise, get basic data from top_scorers table
        const { data: basicData, error: basicError } = await supabase
          .from('top_scorers')
          .select('*')
          .eq('id', id)
          .single();
          
        if (basicError) throw basicError;
        
        if (basicData) {
          setScorer(basicData);
        } else {
          setError("Top scorer not found");
        }
      } catch (error) {
        console.error('Error fetching top scorer details:', error);
        setError("Failed to load top scorer details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTopScorerDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto py-12 px-4 text-center">
        <p>Loading top scorer details...</p>
      </div>
    );
  }

  if (error || !scorer) {
    return (
      <div className="container mx-auto py-12 px-4 text-center">
        <p className="text-red-500">{error || "Top scorer not found"}</p>
        <Button 
          onClick={() => navigate(-1)} 
          className="mt-4"
          variant="outline"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Button 
        onClick={() => navigate(-1)} 
        variant="outline" 
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Top Scorers
      </Button>

      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-lg">
        <div className="md:flex">
          <div className="md:w-1/3 bg-muted p-6 flex flex-col items-center justify-center">
            {scorer.image_url ? (
              <img 
                src={scorer.image_url} 
                alt={scorer.student_name} 
                className="w-48 h-48 object-cover rounded-full border-4 border-primary"
              />
            ) : (
              <div className="w-48 h-48 rounded-full bg-primary/10 border-4 border-primary flex items-center justify-center">
                <User className="h-24 w-24 text-primary" />
              </div>
            )}
            <h1 className="text-2xl font-bold mt-4 text-center">{scorer.student_name}</h1>
            <div className="flex items-center mt-2">
              <Award className="h-5 w-5 text-yellow-500 mr-2" />
              <span className="text-lg font-medium">Top Scorer</span>
            </div>
          </div>

          <div className="md:w-2/3 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Class</h3>
                  <p className="text-lg font-medium flex items-center">
                    <BookOpen className="h-4 w-4 mr-2 text-primary" />
                    {scorer.class}
                  </p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Subject</h3>
                  <p className="text-lg font-medium">{scorer.subject}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Score</h3>
                  <p className="text-lg font-medium">{scorer.score}%</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Achievement Date</h3>
                  <p className="text-lg font-medium flex items-center">
                    <Calendar className="h-4 w-4 mr-2 text-primary" />
                    {new Date(scorer.achievement_date).toLocaleDateString()}
                  </p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Student ID</h3>
                  <p className="text-lg font-medium">{scorer.student_id}</p>
                </div>
              </div>
            </div>
            
            <div className="mt-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Achievement Details</h3>
              <div className="bg-muted/30 p-4 rounded-lg">
                <p>{scorer.details || "This student achieved the highest score in their class for this subject."}</p>
              </div>
            </div>
            
            <div className="mt-6 flex justify-center">
              <div className="bg-primary/10 rounded-full px-6 py-3 inline-flex items-center">
                <Award className="h-6 w-6 text-primary mr-3" />
                <span className="text-xl font-bold">Congratulations!</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}