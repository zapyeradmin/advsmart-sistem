import { Sidebar } from "@/components/ui/sidebar";
import { MessageCircle, BookText, History, Bookmark, Lightbulb } from "lucide-react";
import ChatInterface from "@/components/assistente-ia/chat-interface";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export default function AssistenteIAPage() {
  const [selectedTab, setSelectedTab] = useState("chat");
  
  // Exemplos de perguntas para sugestões
  const promptSuggestions = [
    {
      title: "Análise de Contrato",
      description: "Quais são os pontos críticos que devo analisar em um contrato de locação comercial?",
      icon: <BookText className="h-5 w-5" />,
    },
    {
      title: "Direito do Consumidor",
      description: "Quais são meus direitos ao comprar um produto com defeito?",
      icon: <Lightbulb className="h-5 w-5" />,
    },
    {
      title: "Direito Trabalhista",
      description: "Quais são os requisitos legais para uma demissão por justa causa?",
      icon: <History className="h-5 w-5" />,
    },
    {
      title: "Procedimento Jurídico",
      description: "Quais são os passos para entrar com uma ação de pequenas causas?",
      icon: <Bookmark className="h-5 w-5" />,
    },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pt-0 md:pt-0 pb-10 px-4 md:px-6">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-background/95 pt-16 md:pt-6 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-sans font-bold flex items-center gap-2">
                <MessageCircle className="h-7 w-7 text-accent" />
                Assistente Jurídico IA
              </h1>
              <p className="text-muted-foreground">
                Consulte o assistente jurídico virtual para obter orientações e informações legais
              </p>
            </div>
          </div>
        </header>
        
        {/* Conteúdo principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Área principal do chat - ocupa 2/3 em telas grandes */}
          <div className="lg:col-span-2 h-[calc(100vh-200px)]">
            <ChatInterface />
          </div>
          
          {/* Painel lateral - ocupa 1/3 em telas grandes */}
          <div className="space-y-6">
            <Tabs defaultValue="sugestoes" className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="sugestoes" className="flex-1">Sugestões</TabsTrigger>
                <TabsTrigger value="informacoes" className="flex-1">Informações</TabsTrigger>
              </TabsList>
              
              <TabsContent value="sugestoes" className="space-y-4 mt-4">
                <h3 className="text-lg font-medium">Perguntas Sugeridas</h3>
                {promptSuggestions.map((suggestion, index) => (
                  <Card key={index} className="cursor-pointer hover:bg-muted/50 transition-colors">
                    <CardHeader className="p-4">
                      <CardTitle className="text-md flex items-center gap-2">
                        {suggestion.icon}
                        {suggestion.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground">{suggestion.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
              
              <TabsContent value="informacoes" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="p-4">
                    <CardTitle>Sobre o Assistente IA</CardTitle>
                    <CardDescription>
                      Consultoria jurídica virtual baseada em IA
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 space-y-2">
                    <p className="text-sm">
                      O Assistente Jurídico IA utiliza tecnologia de inteligência artificial para fornecer informações jurídicas gerais, auxiliando advogados e clientes com questões legais.
                    </p>
                    <p className="text-sm">
                      Áreas de especialidade:
                    </p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      <li>Direito Civil</li>
                      <li>Direito do Consumidor</li>
                      <li>Direito Empresarial</li>
                      <li>Direito Contratual</li>
                      <li>Direito Imobiliário</li>
                      <li>Direito de Família</li>
                      <li>Direito Sucessório</li>
                      <li>Direito Eleitoral</li>
                      <li>Direito Administrativo</li>
                      <li>Direito Tributário</li>
                      <li>Direito Previdenciário</li>
                      <li>Direito Ambiental</li>
                      <li>Direito Penal</li>
                      <li>Direito Processual Penal</li>
                      <li>Direito de Execução Penal</li>
                      <li>Direito Trabalhista</li>
                    </ul>
                  </CardContent>
                  <CardFooter className="p-4 border-t">
                    <p className="text-xs text-muted-foreground">
                      Este assistente fornece informações jurídicas gerais apenas para fins educacionais e orientação preliminar. Não substitui o aconselhamento jurídico profissional, consultoria jurídica personalizada ou representação legal. Sempre consulte um advogado qualificado para obter aconselhamento específico sobre sua situação legal.
                    </p>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
}