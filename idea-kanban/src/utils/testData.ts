/**
 * Test Data Generator
 * Generates sample ideas for testing all features
 *
 * Use in browser console:
 * import { generateTestIdeas } from './src/utils/testData'
 * await generateTestIdeas()
 *
 * Creates 20 ideas with varied data to test:
 * - Different statuses across all 7 columns
 * - Various complexity levels
 * - Multiple tools per idea
 * - Various tags
 * - Different excitement levels
 * - All idea sources
 */

import { supabase } from '../lib/supabase';
import { Idea, IdeaStatus } from '../types';

// Sample data for generating test ideas
const SAMPLE_TITLES = [
  'API Design Tool',
  'AI Training Platform',
  'Kanban Board SaaS',
  'Real-time Chat System',
  'Data Analytics Dashboard',
  'Mobile App Framework',
  'CMS for Blogs',
  'E-commerce Platform',
  'Video Streaming Service',
  'Social Network MVP',
  'Project Management Tool',
  'Code Review Platform',
  'Design System Library',
  'CI/CD Pipeline Tool',
  'Documentation Generator',
  'Bug Tracking System',
  'Performance Monitor',
  'API Gateway',
  'Database Migration Tool',
  'DevOps Dashboard',
];

const SAMPLE_DESCRIPTIONS = [
  'A visual tool for designing APIs with drag-and-drop interface and instant preview',
  'Comprehensive platform for learning AI with interactive modules and hands-on projects',
  'Personal project management board with Kanban workflow and real-time sync',
  'Real-time messaging system with rooms, notifications, and file sharing',
  'Interactive dashboard for visualizing business metrics and KPIs',
  'Cross-platform mobile development framework with hot reload',
  'Lightweight CMS for managing blog content with markdown support',
  'Full-featured e-commerce platform with shopping cart and payments',
  'Streaming service for video content with adaptive bitrate',
  'Social network MVP with feeds, messaging, and recommendations',
  'Collaborative project management with tasks, sprints, and timelines',
  'Tool for managing code reviews with CI/CD integration',
  'Comprehensive design system with components and documentation',
  'Automated CI/CD pipeline with testing and deployment',
  'Automatic documentation generator from code comments',
  'Centralized bug tracking with triage and assignment workflows',
  'Real-time application performance monitoring and alerting',
  'Enterprise API gateway with rate limiting and authentication',
  'Tool for planning and executing database migrations safely',
  'Unified dashboard for DevOps operations and monitoring',
];

const SAMPLE_PROBLEMS = [
  'Designing APIs is time-consuming and error-prone',
  'AI learning lacks practical, hands-on experience',
  'Hard to track ideas across different stages',
  'Team communication is scattered across platforms',
  'Data insights are buried in spreadsheets',
  'Mobile development requires multiple codebases',
  'Blog management tools are too complex',
  'E-commerce platforms are expensive to build',
  'Video hosting requires expensive infrastructure',
  'Building social features is very complex',
  'Project teams lack visibility into work',
  'Code reviews are bottlenecks in development',
  'Design consistency is hard to maintain',
  'Manual deployments are error-prone',
  'API documentation is always out of date',
  'Bug reports are disorganized and lost',
  'Performance issues are hard to diagnose',
  'API management is complex at scale',
  'Database changes are risky and slow',
  'Operations teams lack visibility',
];

const SAMPLE_BENEFICIARIES = [
  'API developers and architects',
  'Students and professionals learning AI',
  'Product managers and teams',
  'Remote teams and distributed groups',
  'Business analysts and executives',
  'Mobile app developers',
  'Content creators and writers',
  'E-commerce businesses',
  'Content platforms and publishers',
  'Social network entrepreneurs',
  'Product and engineering teams',
  'Development teams',
  'Product and design teams',
  'DevOps and engineering teams',
  'Technical writers and developers',
  'Engineering teams',
  'DevOps and SRE teams',
  'Enterprise users',
  'Database administrators',
  'Operations teams',
];

const SAMPLE_TAGS = [
  'api-design',
  'developer-tools',
  'ai-learning',
  'project-management',
  'communication',
  'analytics',
  'mobile-app',
  'cms',
  'e-commerce',
  'video-streaming',
  'social-network',
  'collaboration',
  'code-review',
  'design-system',
  'devops',
  'automation',
  'monitoring',
  'security',
  'database',
  'infrastructure',
];

const STATUSES: IdeaStatus[] = [
  'spark',
  'exploring',
  'designing',
  'building',
  'testing',
  'live',
  'archived',
];

export const generateTestIdeas = async (count: number = 20) => {
  console.log(`Generating ${count} test ideas...`);

  try {
    for (let i = 0; i < count; i++) {
      const status = STATUSES[i % STATUSES.length];
      const complexity = ['quick', 'medium', 'big'][i % 3];
      const excitement_level = ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5;
      const source = ['claude', 'chatgpt', 'client', 'shower', 'other'][i % 5];

      // Create idea
      const { data: idea, error: ideaError } = await supabase
        .from('ideas')
        .insert([
          {
            title: SAMPLE_TITLES[i % SAMPLE_TITLES.length],
            description: SAMPLE_DESCRIPTIONS[i % SAMPLE_DESCRIPTIONS.length],
            problem: SAMPLE_PROBLEMS[i % SAMPLE_PROBLEMS.length],
            beneficiary: SAMPLE_BENEFICIARIES[i % SAMPLE_BENEFICIARIES.length],
            status,
            excitement_level,
            complexity,
            source,
            diagram_type: ['flowchart', 'architecture', 'mind_map', 'none'][i % 4],
          },
        ])
        .select()
        .single();

      if (ideaError) {
        console.error(`Error creating idea ${i + 1}:`, ideaError);
        continue;
      }

      console.log(`✓ Created idea ${i + 1}: "${idea.title}" (${status})`);

      // Add tools (2-3 per idea)
      const toolsToAdd = [
        'n8n',
        'supabase',
        'claude_api',
        'lovable',
        'other',
      ].slice(i % 3, (i % 3) + 2);

      if (toolsToAdd.length > 0) {
        const { error: toolsError } = await supabase.from('idea_tools').insert(
          toolsToAdd.map((tool) => ({
            idea_id: idea.id,
            tool,
          }))
        );

        if (toolsError) {
          console.warn(`Warning: Could not add tools to idea ${i + 1}`, toolsError);
        }
      }

      // Add tags (2-3 per idea)
      const tagsToAdd = SAMPLE_TAGS.slice(
        (i * 2) % SAMPLE_TAGS.length,
        ((i * 2) % SAMPLE_TAGS.length) + 3
      );

      if (tagsToAdd.length > 0) {
        const { error: tagsError } = await supabase.from('idea_tags').insert(
          tagsToAdd.map((tag) => ({
            idea_id: idea.id,
            tag,
          }))
        );

        if (tagsError) {
          console.warn(`Warning: Could not add tags to idea ${i + 1}`, tagsError);
        }
      }
    }

    console.log(`✅ Successfully created ${count} test ideas!`);
    console.log('Refresh your browser to see the new ideas.');
  } catch (error) {
    console.error('Error generating test ideas:', error);
    throw error;
  }
};

/**
 * Delete all test ideas (use with caution!)
 *
 * In browser console:
 * import { deleteAllIdeas } from './src/utils/testData'
 * await deleteAllIdeas()
 */
export const deleteAllIdeas = async () => {
  console.warn('⚠️  Deleting ALL ideas from database...');

  try {
    // Delete in correct order (relations first)
    const { error: linksError } = await supabase.from('idea_links').delete().gt('id', '0');
    if (linksError) console.error('Error deleting links:', linksError);

    const { error: tagsError } = await supabase.from('idea_tags').delete().gt('id', '0');
    if (tagsError) console.error('Error deleting tags:', tagsError);

    const { error: toolsError } = await supabase.from('idea_tools').delete().gt('id', '0');
    if (toolsError) console.error('Error deleting tools:', toolsError);

    const { error: ideasError } = await supabase.from('ideas').delete().gt('id', '0');
    if (ideasError) console.error('Error deleting ideas:', ideasError);

    console.log('✅ All ideas deleted successfully');
    console.log('Refresh your browser to see changes.');
  } catch (error) {
    console.error('Error deleting ideas:', error);
    throw error;
  }
};

/**
 * Export test data for analysis
 *
 * In browser console:
 * import { exportTestData } from './src/utils/testData'
 * const data = await exportTestData()
 */
export const exportTestData = async () => {
  try {
    const { data: ideas, error } = await supabase.from('ideas').select(`
      *,
      idea_tags(tag),
      idea_tools(tool),
      idea_links(link_type, idea_id_to)
    `);

    if (error) throw error;

    console.log(`📊 Exported ${ideas.length} ideas`);
    console.log(ideas);

    return ideas;
  } catch (error) {
    console.error('Error exporting test data:', error);
    throw error;
  }
};
