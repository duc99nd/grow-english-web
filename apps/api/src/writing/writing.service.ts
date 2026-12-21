import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  type CheckTextResponse,
  type GrammarIssue,
  type LanguageToolMatch,
  LanguageVariant,
} from './dto/writing.dto';
import { LanguageToolService } from './languagetool.service';

@Injectable()
export class WritingService {
  private readonly logger = new Logger(WritingService.name);

  constructor(
    @Inject(LanguageToolService)
    private readonly languageToolService: LanguageToolService,
    @Inject(PrismaClient) private readonly prisma: PrismaClient
  ) {}

  async checkText(
    text: string,
    language: LanguageVariant = LanguageVariant.EN_US
  ): Promise<CheckTextResponse> {
    // Call LanguageTool
    const ltResponse = await this.languageToolService.checkText(text, language);

    // Get all rule metas for enrichment
    const ruleMetas = await this.prisma.grammarRuleMeta.findMany({
      where: { isEnabled: true },
    });

    this.logger.debug(`Loaded ${ruleMetas.length} rule metas from database`);
    const ruleMetaMap = new Map(ruleMetas.map((r) => [r.ruleId, r]));

    // Enrich issues with Vietnamese explanations
    const issues: GrammarIssue[] = ltResponse.matches.map((match, index) => {
      const ruleMeta = ruleMetaMap.get(match.rule.id);
      const category = this.mapCategory(match.rule.category.id);

      if (ruleMeta) {
        this.logger.debug(`Matched rule: ${match.rule.id} -> ${ruleMeta.shortTitleVi}`);
      } else {
        this.logger.debug(`No meta for rule: ${match.rule.id}`);
      }

      return {
        id: `issue_${index + 1}`,
        offset: match.offset,
        length: match.length,
        text: text.substring(match.offset, match.offset + match.length),
        category,
        ruleId: match.rule.id,
        message: match.message,
        shortTitleVi: ruleMeta?.shortTitleVi || this.getFallbackTitle(category),
        explanationVi: ruleMeta?.explanationVi || this.getFallbackExplanation(match, category),
        replacements: match.replacements.slice(0, 3).map((r) => r.value),
        lessonId: ruleMeta?.lessonId || undefined,
        severity: (ruleMeta?.severity as 'low' | 'medium' | 'high') || 'medium',
      };
    });

    // Calculate stats
    const stats = {
      total: issues.length,
      byCategory: {
        grammar: issues.filter((i) => i.category === 'grammar').length,
        spelling: issues.filter((i) => i.category === 'spelling').length,
        punctuation: issues.filter((i) => i.category === 'punctuation').length,
        style: issues.filter((i) => i.category === 'style').length,
      },
    };

    return { stats, issues };
  }

  private mapCategory(ltCategory: string): string {
    const categoryMap: Record<string, string> = {
      GRAMMAR: 'grammar',
      TYPOS: 'spelling',
      PUNCTUATION: 'punctuation',
      STYLE: 'style',
      MISC: 'style',
      TYPOGRAPHY: 'punctuation',
      CASING: 'style',
      REDUNDANCY: 'style',
      CONFUSED_WORDS: 'grammar',
    };

    return categoryMap[ltCategory] || 'grammar';
  }

  private getFallbackTitle(category: string): string {
    const titleMap: Record<string, string> = {
      grammar: 'Lỗi ngữ pháp',
      spelling: 'Lỗi chính tả',
      punctuation: 'Lỗi dấu câu',
      style: 'Lỗi văn phong',
    };

    return titleMap[category] || 'Lỗi ngữ pháp';
  }

  private getFallbackExplanation(match: LanguageToolMatch, category: string): string {
    // Use LanguageTool's message as fallback
    let explanation = match.message;

    // Add context-specific hints
    if (category === 'grammar' && match.replacements.length > 0) {
      explanation += ` Gợi ý: "${match.replacements[0].value}".`;
    }

    return explanation;
  }

  async recordMistake(
    userId: string,
    ruleId: string,
    category: string,
    lessonId?: string
  ): Promise<void> {
    await this.prisma.userGrammarMistake.upsert({
      where: { userId_ruleId: { userId, ruleId } },
      update: {
        count: { increment: 1 },
        lastSeenAt: new Date(),
        lessonId: lessonId ?? undefined,
        category,
      },
      create: {
        userId,
        ruleId,
        category,
        lessonId,
        count: 1,
      },
    });
  }
}
