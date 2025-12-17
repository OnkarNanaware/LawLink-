import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Brain, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import Chatbot from '@/components/Chatbot';

const GOOGLE_API_KEY = 'AIzaSyD2vztTQf_o4IqbXDU-b2oapud4mbrYkzE';

interface Question {
  question: string;
  options: string[];
  correct: number;
}

const Quizzes = () => {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);

  const generateQuiz = async () => {
    if (!topic) {
      toast({ title: 'Error', description: 'Please select a topic', variant: 'destructive' });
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
                text: `Generate 5 multiple choice questions about ${topic} in legal studies. Format as JSON array with structure: [{"question": "...", "options": ["A", "B", "C", "D"], "correct": 0}]. Use correct field as index of right answer (0-3).`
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
        setQuestions(parsed);
        setAnswers({});
        setShowResults(false);
        toast({ title: 'Success', description: 'Quiz generated successfully!' });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to generate quiz', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const submitQuiz = () => {
    setShowResults(true);
    const score = questions.filter((q, i) => answers[i] === q.options[q.correct]).length;
    toast({ title: 'Quiz Complete', description: `You scored ${score}/${questions.length}!` });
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
                <Brain className="h-6 w-6 text-primary" />
                AI Quiz Generator
              </CardTitle>
              <CardDescription>Test your legal knowledge with AI-generated quizzes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Select Topic</Label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a topic" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Constitutional Law">Constitutional Law</SelectItem>
                    <SelectItem value="Criminal Law">Criminal Law</SelectItem>
                    <SelectItem value="Contract Law">Contract Law</SelectItem>
                    <SelectItem value="Property Law">Property Law</SelectItem>
                    <SelectItem value="Corporate Law">Corporate Law</SelectItem>
                    <SelectItem value="Family Law">Family Law</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={generateQuiz} disabled={loading} className="w-full">
                {loading ? 'Generating...' : 'Generate Quiz'}
              </Button>
            </CardContent>
          </Card>

          {questions.length > 0 && (
            <>
              {questions.map((q, qIdx) => (
                <Card key={qIdx}>
                  <CardHeader>
                    <CardTitle className="text-lg">Question {qIdx + 1}</CardTitle>
                    <CardDescription>{q.question}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup
                      value={answers[qIdx]}
                      onValueChange={(val) => setAnswers({ ...answers, [qIdx]: val })}
                      disabled={showResults}
                    >
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center space-x-2 p-2 rounded hover:bg-muted">
                          <RadioGroupItem value={opt} id={`q${qIdx}-o${oIdx}`} />
                          <Label htmlFor={`q${qIdx}-o${oIdx}`} className="flex-1 cursor-pointer">
                            {opt}
                            {showResults && opt === q.options[q.correct] && (
                              <CheckCircle className="inline ml-2 h-4 w-4 text-green-500" />
                            )}
                            {showResults && answers[qIdx] === opt && opt !== q.options[q.correct] && (
                              <XCircle className="inline ml-2 h-4 w-4 text-red-500" />
                            )}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </CardContent>
                </Card>
              ))}

              {!showResults && (
                <Button onClick={submitQuiz} className="w-full" size="lg">
                  Submit Quiz
                </Button>
              )}
            </>
          )}
        </div>
      </main>

      <Chatbot />
    </div>
  );
};

export default Quizzes;
