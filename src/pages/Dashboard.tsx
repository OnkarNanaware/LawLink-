import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Brain, Scale, Newspaper, Briefcase, MessageSquare, LogOut } from 'lucide-react';
import LanguageSelector from '@/components/LanguageSelector';
import Chatbot from '@/components/Chatbot';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const features = [
    { icon: FileText, title: 'Document Generator', path: '/documents', color: 'text-blue-500' },
    { icon: Brain, title: 'Quizzes & Tests', path: '/quizzes', color: 'text-purple-500' },
    { icon: Scale, title: 'Case Law Library', path: '/case-law', color: 'text-amber-500' },
    { icon: Newspaper, title: 'Legal News', path: '/news', color: 'text-green-500' },
    { icon: Briefcase, title: 'Career Corner', path: '/careers', color: 'text-red-500' },
    { icon: MessageSquare, title: 'Law Society', path: '/society', color: 'text-indigo-500' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <nav className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Scale className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">LawLink</span>
          </div>
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Your Dashboard</h1>
          <p className="text-muted-foreground">Access all features from one place</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature) => (
            <Card
              key={feature.path}
              className="cursor-pointer hover:shadow-elegant transition-all"
              onClick={() => navigate(feature.path)}
            >
              <CardHeader>
                <feature.icon className={`h-12 w-12 ${feature.color} mb-4`} />
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>
                  Click to access {feature.title.toLowerCase()}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </main>

      <Chatbot />
    </div>
  );
};

export default Dashboard;
