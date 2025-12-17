import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Scale, Search, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import Chatbot from '@/components/Chatbot';

const GOOGLE_API_KEY = 'AIzaSyD2vztTQf_o4IqbXDU-b2oapud4mbrYkzE';

interface CaseResult {
  title: string;
  summary: string;
  citation: string;
}

const CaseLaw = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CaseResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  const searchCases = async () => {
    if (!query) {
      toast({ title: 'Error', description: 'Please enter a search query', variant: 'destructive' });
      return;
    }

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
                text: `Find and summarize 5 landmark legal cases related to: ${query}. Format as JSON array: [{"title": "...", "summary": "...", "citation": "..."}]`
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
        setResults(parsed);
        toast({ title: 'Success', description: `Found ${parsed.length} cases` });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Search failed', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const toggleBookmark = (title: string) => {
    if (bookmarks.includes(title)) {
      setBookmarks(bookmarks.filter(b => b !== title));
      toast({ title: 'Removed from bookmarks' });
    } else {
      setBookmarks([...bookmarks, title]);
      toast({ title: 'Added to bookmarks' });
    }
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
                <Scale className="h-6 w-6 text-primary" />
                Case Law Library
              </CardTitle>
              <CardDescription>Search and explore landmark legal cases</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && searchCases()}
                  placeholder="Search for cases (e.g., property disputes, contract law)..."
                />
                <Button onClick={searchCases} disabled={loading}>
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {results.map((caseItem, idx) => (
            <Card key={idx}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{caseItem.title}</CardTitle>
                    <CardDescription className="mt-1">{caseItem.citation}</CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleBookmark(caseItem.title)}
                  >
                    <Bookmark
                      className={`h-5 w-5 ${bookmarks.includes(caseItem.title) ? 'fill-primary text-primary' : ''}`}
                    />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{caseItem.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <Chatbot />
    </div>
  );
};

export default CaseLaw;
