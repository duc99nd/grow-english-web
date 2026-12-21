'use client';

import { apiFetch } from '@/lib/api-client';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
} from '@english-learning/ui';
import { Loader2, Save, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface GeneratedWord {
  word: string;
  pronunciation: string;
  type: string;
  definition: string;
  translation: string;
  example: string;
  collocations: string; // Comma separated
  mnemonic: string;
  context: string;
}

export default function VocabularyGeneratorPage() {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('INTERMEDIATE');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedData, setGeneratedData] = useState<GeneratedWord[]>([]);

  const handleGenerate = async () => {
    if (!topic) return;
    setIsGenerating(true);

    try {
      // Mock AI Generation delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Mock AI Response based on topic
      const mockResult: GeneratedWord[] = Array.from({ length: 5 }).map((_, i) => ({
        word: `${topic} ${i + 1}`,
        pronunciation: '/wɜːd/',
        type: i % 2 === 0 ? 'noun' : 'verb',
        definition: `A specific definition of ${topic} ${i + 1} in the context of ${topic}`,
        translation: `Nghĩa của ${topic} ${i + 1}`,
        example: `Used in a Sentence: This is an example of ${topic} ${i + 1}.`,
        collocations: `good ${topic}, bad ${topic}`,
        mnemonic: `Think of ${topic} + ${i}`,
        context: topic,
      }));

      setGeneratedData(mockResult);
      toast.success('Generated vocabulary draft!');
    } catch (_error) {
      toast.error('Failed to generate vocabulary');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async (status: 'DRAFT' | 'PUBLISHED') => {
    if (!topic || generatedData.length === 0) return;
    setIsSaving(true);

    try {
      // 1. Create Vocabulary Set
      const _setResponse = await apiFetch<unknown>('/vocabulary', {
        method: 'POST',
        body: JSON.stringify({
          title: topic,
          slug: `${topic.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
          level: level,
          status: status,
          published: status === 'PUBLISHED',
        }),
      });

      // 2. Add Words (Mock batch - TODO: implement actual API call)

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success(`Vocabulary set saved as ${status}!`);
      setGeneratedData([]);
      setTopic('');
    } catch (_error) {
      toast.error('Failed to save vocabulary set');
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = (index: number, field: keyof GeneratedWord, value: string) => {
    const newData = [...generatedData];
    newData[index] = { ...newData[index], [field]: value };
    setGeneratedData(newData);
  };

  const handleDeleteRow = (index: number) => {
    const newData = [...generatedData];
    newData.splice(index, 1);
    setGeneratedData(newData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">AI Vocabulary Generator</h1>
        <div className="flex items-center gap-2">{/* Additional header actions if needed */}</div>
      </div>

      <div className="grid gap-6 md:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              1. Input Strategy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 items-end">
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="topic">Topic / Context</Label>
                <Input
                  id="topic"
                  placeholder="e.g. Environmental Issues, Job Interview, Airport Security..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="level">Target Level</Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BEGINNER">Beginner (A1-A2)</SelectItem>
                    <SelectItem value="INTERMEDIATE">Intermediate (B1-B2)</SelectItem>
                    <SelectItem value="ADVANCED">Advanced (C1-C2)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-3">
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || !topic}
                  className="w-full md:w-auto"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Enriching Content via AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Draft
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {generatedData.length > 0 && (
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between bg-muted/50">
              <div>
                <CardTitle>2. Review & Refine ({generatedData.length} words)</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Edit definitions, translations, and examples to ensure quality before saving.
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setGeneratedData([])}>
                  Clear
                </Button>
                <Button variant="secondary" onClick={() => handleSave('DRAFT')} disabled={isSaving}>
                  Save Draft
                </Button>
                <Button onClick={() => handleSave('PUBLISHED')} disabled={isSaving}>
                  {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Publish Now
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="border-t">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[150px]">Word & Type</TableHead>
                      <TableHead className="w-[250px]">Definition & Context</TableHead>
                      <TableHead className="w-[200px]">Translation</TableHead>
                      <TableHead className="w-[250px]">Example & Collocations</TableHead>
                      <TableHead className="w-[50px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {generatedData.map((row, index) => (
                      <TableRow key={`${index}-${row.word}`}>
                        <TableCell className="align-top space-y-2">
                          <Input
                            value={row.word}
                            onChange={(e) => updateField(index, 'word', e.target.value)}
                            className="font-bold"
                          />
                          <div className="flex gap-1">
                            <Input
                              value={row.pronunciation}
                              onChange={(e) => updateField(index, 'pronunciation', e.target.value)}
                              className="text-xs text-muted-foreground h-7"
                              placeholder="IPA"
                            />
                            <Input
                              value={row.type}
                              onChange={(e) => updateField(index, 'type', e.target.value)}
                              className="text-xs h-7 w-16"
                              placeholder="Type"
                            />
                          </div>
                          <Input
                            value={row.mnemonic}
                            onChange={(e) => updateField(index, 'mnemonic', e.target.value)}
                            className="text-xs border-dashed text-muted-foreground"
                            placeholder="Mnemonic..."
                          />
                        </TableCell>
                        <TableCell className="align-top space-y-2">
                          <Textarea
                            value={row.definition}
                            onChange={(e) => updateField(index, 'definition', e.target.value)}
                            className="min-h-[80px] text-sm"
                            placeholder="Definition"
                          />
                          <Input
                            value={row.context}
                            onChange={(e) => updateField(index, 'context', e.target.value)}
                            className="text-xs bg-muted/50"
                            placeholder="Context usage..."
                          />
                        </TableCell>
                        <TableCell className="align-top">
                          <Textarea
                            value={row.translation}
                            onChange={(e) => updateField(index, 'translation', e.target.value)}
                            className="min-h-[80px] text-sm"
                          />
                        </TableCell>
                        <TableCell className="align-top space-y-2">
                          <Textarea
                            value={row.example}
                            onChange={(e) => updateField(index, 'example', e.target.value)}
                            className="min-h-[60px] text-sm italic"
                            placeholder="Example sentence"
                          />
                          <Input
                            value={row.collocations}
                            onChange={(e) => updateField(index, 'collocations', e.target.value)}
                            className="text-xs text-blue-600"
                            placeholder="Collocations..."
                          />
                        </TableCell>
                        <TableCell className="align-top">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteRow(index)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
