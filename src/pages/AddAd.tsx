import { Header } from "@/components/Header";
import { AddAdForm } from "@/components/AddAdForm";
import { LiveAnalyzeForm } from "@/components/LiveAnalyzeForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sparkles } from "lucide-react";

const AddAd = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-11 w-11 rounded-xl bg-gradient-hero flex items-center justify-center shadow-lg">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">Analyze Ad</h1>
            <p className="text-sm text-muted-foreground">Paste ad details and get AI-powered creative scoring</p>
          </div>
        </div>

        <Tabs defaultValue="manual" className="space-y-6">
          <TabsList className="bg-muted/60">
            <TabsTrigger value="manual">Manual Ad</TabsTrigger>
            <TabsTrigger value="meta">Meta Ad Library</TabsTrigger>
          </TabsList>
          <TabsContent value="manual">
            <AddAdForm />
          </TabsContent>
          <TabsContent value="meta">
            <LiveAnalyzeForm />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AddAd;
