import { Card } from "@/components/ui/card";
import { FileText, Brain, BookOpen, MessageSquare, Newspaper, Briefcase } from "lucide-react";
import { useNavigate } from "react-router-dom";

const features = [
  {
    icon: FileText,
    title: "AI Document Generation",
    description: "Create legal documents, contracts, and petitions with intelligent AI assistance. Save hours of drafting time.",
    color: "text-secondary",
    link: "/documents",
  },
  {
    icon: Brain,
    title: "Smart Quizzes",
    description: "Test your knowledge with AI-generated quizzes. Get instant feedback and personalized learning paths.",
    color: "text-accent",
    link: "/quizzes",
  },
  {
    icon: BookOpen,
    title: "Case Law Research",
    description: "Access thousands of case laws with AI-powered summarization and intelligent search capabilities.",
    color: "text-secondary",
    link: "/case-law",
  },
  {
    icon: MessageSquare,
    title: "AI Legal Assistant",
    description: "Get instant answers to legal questions, guidance on procedures, and contextual help 24/7.",
    color: "text-accent",
    link: "/society",
  },
  {
    icon: Newspaper,
    title: "Legal News Feed",
    description: "Stay updated with the latest amendments, judgments, and legal developments with AI-curated content.",
    color: "text-secondary",
    link: "/news",
  },
  {
    icon: Briefcase,
    title: "Career Opportunities",
    description: "Discover internships, jobs, and competitions tailored to your profile and interests.",
    color: "text-accent",
    link: "/careers",
  },
];

const Features = () => {
  const navigate = useNavigate();
  
  return (
    <section id="features" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold">
            Everything You Need to Excel
          </h2>
          <p className="text-lg text-muted-foreground">
            Comprehensive tools powered by AI to transform your legal learning and practice
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="p-8 bg-gradient-card border-border hover:shadow-lg transition-all duration-300 group cursor-pointer"
              onClick={() => navigate(feature.link)}
            >
              <div className={`${feature.color} mb-4 p-3 bg-muted rounded-lg w-fit group-hover:scale-110 transition-transform`}>
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
