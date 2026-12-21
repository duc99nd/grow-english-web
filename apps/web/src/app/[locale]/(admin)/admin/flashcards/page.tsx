'use client';

import { Badge, Button, Input } from '@english-learning/ui';
import { Edit, Layers, Plus, Search, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const mockDecks = [
  {
    id: 1,
    name: 'IELTS Vocabulary',
    cards: 500,
    category: 'IELTS',
    reviews: 12345,
    status: 'published',
  },
  {
    id: 2,
    name: 'Business English',
    cards: 300,
    category: 'Business',
    reviews: 8765,
    status: 'published',
  },
  {
    id: 3,
    name: 'Academic Words',
    cards: 200,
    category: 'Academic',
    reviews: 5432,
    status: 'published',
  },
  {
    id: 4,
    name: 'Daily Expressions',
    cards: 150,
    category: 'General',
    reviews: 3456,
    status: 'draft',
  },
];

export default function FlashcardManagement() {
  const t = useTranslations('admin');
  const [searchQuery, setSearchQuery] = useState('');
  const filteredDecks = mockDecks.filter((deck) =>
    deck.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('flashcards.title')}</h1>
          <p className="text-muted-foreground">{t('flashcards.decks')}</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> {t('common.create')}
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t('common.search')}
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="bg-card rounded-xl border overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-4 font-medium">{t('flashcards.decks')}</th>
              <th className="text-left p-4 font-medium">{t('flashcards.cards')}</th>
              <th className="text-left p-4 font-medium">Category</th>
              <th className="text-left p-4 font-medium">Reviews</th>
              <th className="text-left p-4 font-medium">{t('blog.status')}</th>
              <th className="text-right p-4 font-medium">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredDecks.map((deck) => (
              <tr key={deck.id} className="border-t hover:bg-muted/30 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Layers className="h-5 w-5 text-primary" />
                    <span className="font-medium">{deck.name}</span>
                  </div>
                </td>
                <td className="p-4">{deck.cards}</td>
                <td className="p-4">
                  <Badge variant="outline">{deck.category}</Badge>
                </td>
                <td className="p-4 text-muted-foreground">{deck.reviews.toLocaleString()}</td>
                <td className="p-4">
                  <Badge
                    variant={deck.status === 'published' ? 'default' : 'secondary'}
                    className={deck.status === 'published' ? 'bg-success/10 text-success' : ''}
                  >
                    {deck.status === 'published' ? t('common.published') : t('common.draft')}
                  </Badge>
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="icon">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
