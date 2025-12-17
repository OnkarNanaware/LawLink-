import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Briefcase, MapPin, Clock, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import Chatbot from '@/components/Chatbot';

const GOOGLE_API_KEY = 'AIzaSyD2vztTQf_o4IqbXDU-b2oapud4mbrYkzE';

interface Opportunity {
  title: string;
  organization: string;
  type: string;
  location: string;
  duration: string;
  description: string;
}

const Careers = () => {
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GOOGLE_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `Generate 10 legal career opportunities including internships, jobs, and competitions. Format as JSON: [{"title": "...", "organization": "...", "type": "Internship/Job/Competition", "location": "...", "duration": "...", "description": "..."}]`
              }]
            }]
          })
        }
      );

      const data = await response.json();
      const text = data.candidates[0].content.parts[0].text;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        setOpportunities(parsed);
      }
    } catch (error) {
      console.error('Failed to fetch opportunities');
    } finally {
      setLoading(false);
    }
  };

  const applyForOpportunity = (title: string) => {
    toast({ title: 'Application Submitted', description: `Your interest in "${title}" has been recorded!` });
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <nav className="bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-6 w-6 text-primary" />
                Career Corner
              </CardTitle>
              <CardDescription>Discover internships, jobs, and competitions</CardDescription>
            </CardHeader>
          </Card>

          {loading ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Loading opportunities...</p>
              </CardContent>
            </Card>
          ) : (
            opportunities.map((opp, idx) => (
              <Card key={idx} className="hover:shadow-elegant transition-all">
                <CardHeader>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{opp.title}</CardTitle>
                      <CardDescription className="mt-1">{opp.organization}</CardDescription>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <Badge variant="default">{opp.type}</Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {opp.location}
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {opp.duration}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm">{opp.description}</p>
                  <Button onClick={() => applyForOpportunity(opp.title)} className="w-full">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Express Interest
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>

      <Chatbot />
    </div>
  );
};

export default Careers;
