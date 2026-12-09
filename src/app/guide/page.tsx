import { Metadata } from 'next';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { 
  BookOpen, 
  UserPlus, 
  Target, 
  Newspaper, 
  Share2, 
  Users, 
  Flame, 
  ArrowLeft,
  ArrowRight,
  Zap,
  ShieldCheck,
  Heart,
  HeartHandshake,
  LayoutGrid,
  TrendingUp,
  MessageSquare,
  Sparkles,
  Award,
  ChevronRight,
  ShieldAlert,
  Globe,
  Quote,
  Store,
  Package,
  Utensils,
  Gift
} from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { GuidePageClient } from '@/components/guide/guide-page-client';
import AppShell from '@/components/layout/app-shell';

export const metadata: Metadata = {
  title: 'App Guide - BornAgain Global',
  description: 'A complete guide to using BornAgain Global for soul winning and testifying. Learn how to log souls, join campaigns, and grow in the Kingdom.',
};

const gettingStartedItems = [
  { 
    step: "1", 
    title: "Complete Identity", 
    description: "Add your photo and church info to activate your presence in the directory.", 
    icon: UserPlus,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10"
  },
  { 
    step: "2", 
    title: "Daily Disciplines", 
    description: "Build spiritual stamina by logging prayer and Word study daily.", 
    icon: Zap,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10"
  },
  { 
    step: "3", 
    title: "Share Proclamations", 
    description: "Publish what God has done to encourage the Body and give Him glory.", 
    icon: Newspaper,
    color: "text-primary",
    bgColor: "bg-primary/10"
  },
  { 
    step: "4", 
    title: "Log the Harvest", 
    description: "Record every convert you lead to Christ to begin their follow-up.", 
    icon: Heart,
    color: "text-red-500",
    bgColor: "bg-red-500/10"
  },
  { 
    step: "5", 
    title: "The Alliance", 
    description: "Find a partner to stay sharp and motivated in your spiritual walk.", 
    icon: HeartHandshake,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10"
  },
  { 
    step: "6", 
    title: "Mission Crusades", 
    description: "Join mass missions or launch your own to impact cities and nations.", 
    icon: Target,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10"
  },
  { 
    step: "7", 
    title: "Nurturing Hubs", 
    description: "Connect converts to community groups for long-term growth and care.", 
    icon: Users,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10"
  },
];

const journeyPhases = [
  {
    title: "Phase 1: Personal Consecration",
    description: "Victory in the field starts with victory in the secret place.",
    icon: Zap,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    items: [
      {
        title: "The Daily Altar",
        content: "Use the Daily Disciplines tracker to maintain a consistent habit of Prayer, Word Study, and Church Attendance."
      },
      {
        title: "Digital Revelation",
        content: "Capture Spirit-led insights as you read. Highlight verses and save notes in your private journal to track your growth."
      }
    ]
  },
  {
    title: "Phase 2: Public Proclamation",
    description: "We overcome by the blood of the Lamb and the word of our testimony.",
    icon: Sparkles,
    color: "text-primary",
    bgColor: "bg-primary/10",
    items: [
      {
        title: "Recording Miracles",
        content: "Post testimonies categorized by theme (Healing, Provision, etc.) so others can find specific encouragement."
      },
      {
        title: "Answered Prayers",
        content: "When God fulfills a request, link it to a testimony. This creates a chain of evidence for God's faithfulness."
      }
    ]
  },
  {
    title: "Phase 3: Tactical Harvesting",
    description: "Mobilizing for the Great Commission through coordinated Kingdom effort.",
    icon: Flame,
    color: "text-orange-600",
    bgColor: "bg-orange-600/10",
    items: [
      {
        title: "Soul Winning Logs",
        content: "Log converts immediately with contact and spiritual context. This ensures a seamless follow-up process."
      },
      {
        title: "Mission Campaigns",
        content: "Organize mass outreach events using the Campaigns tool. Recruit participants, set goals, and use group chats for real-time field coordination."
      }
    ]
  },
  {
    title: "Phase 4: Collective Preservation",
    description: "Nurturing new birth through accountability and shared history.",
    icon: HeartHandshake,
    color: "text-blue-600",
    bgColor: "bg-blue-600/10",
    items: [
      {
        title: "Shared Follow-up",
        content: "Assign souls to Fellowship Groups. Members share an interaction log, allowing the whole community to nurture converts."
      },
      {
        title: "AI Strategy Agent",
        content: "Use AI-powered analysis to get personalized follow-up suggestions and encouraging message templates for every soul you log."
      }
    ]
  },
  {
    title: "Phase 5: Community Feeding",
    description: "Feeding the flock through daily spiritual focus and agreement.",
    icon: BookOpen,
    color: "text-purple-600",
    bgColor: "bg-purple-600/10",
    items: [
      {
        title: "Daily Word Hub",
        content: "Organizers publish a 'Word for Today' in their groups, providing members with a unified spiritual focus and prayer goal."
      },
      {
        title: "Spiritual Agreement",
        content: "React to devotionals with 'Amen' or 'Hallelujah' to signify agreement. Share these seeds to spread the light globally."
      }
    ]
  }
];

export default function GuidePage() {
  return (
    <AppShell>
      <div className="space-y-12 max-w-6xl mx-auto pb-32 text-left">
        {/* Immersive Header */}
        <header className="relative space-y-6 pt-8 pb-12 overflow-hidden rounded-[3rem] bg-[#09090b] text-white border-2 border-primary/20 shadow-2xl">
          <div className="absolute inset-0 z-0 opacity-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(249,116,22,0.4),transparent_50%)]" />
            <div className="grid grid-cols-6 gap-8 rotate-12 opacity-10">
              {[...Array(24)].map((_, i) => <Globe key={i} className="h-24 w-24 text-primary" />)}
            </div>
          </div>

          <div className="relative z-10 px-8 sm:px-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 mb-4">
                <Badge className="bg-primary text-white font-black px-4 py-1 rounded-full uppercase tracking-[0.2em] text-[10px] border-none shadow-lg shadow-primary/20">
                  ACTIVE WORKFORCE
                </Badge>
              </div>
              <h1 className="text-4xl sm:text-6xl font-black font-headline tracking-tighter uppercase leading-none text-balance text-left">
                The Kingdom <br/>
                <span className="text-primary">Mobilization Guide</span>
              </h1>
              <p className="text-zinc-400 text-lg sm:text-xl font-medium italic leading-relaxed max-w-md">
                Equipping the redeemed for a strategic and organized global harvest.
              </p>
            </div>
            <div className="flex shrink-0">
               <div className="h-24 w-24 sm:h-32 sm:w-32 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl backdrop-blur-md relative group transition-transform hover:scale-105">
                  <BookOpen className="h-10 w-10 sm:h-14 sm:w-14 text-primary group-hover:animate-pulse" />
                  <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-primary animate-bounce" />
               </div>
            </div>
          </div>
        </header>

        <Separator className="opacity-20" />

        {/* 7-Step Path */}
        <section className="space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
              <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
                      <Target className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-black font-headline uppercase tracking-tight">The 7-Step Path to Impact</h2>
              </div>
              <p className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-[0.3em]">Phase: Onboarding</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {gettingStartedItems.map((item) => (
                  <Card key={item.step} className="group relative border-2 border-dashed bg-card/50 backdrop-blur-sm rounded-[2rem] hover:border-primary/40 transition-all duration-500 overflow-hidden shadow-sm hover:shadow-xl">
                      <CardHeader className="p-6 pb-2">
                          <div className={cn("h-12 w-12 rounded-[1.25rem] flex items-center justify-center mb-4 shadow-inner transition-transform group-hover:scale-110 duration-500", item.bgColor)}>
                              <item.icon className={cn("h-6 w-6", item.color)} />
                          </div>
                          <CardTitle className="text-lg font-black uppercase tracking-tight group-hover:text-primary transition-colors">{item.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="p-6 pt-0">
                          <p className="text-sm text-muted-foreground leading-relaxed font-medium">{item.description}</p>
                      </CardContent>
                      <div className="absolute top-2 right-6 text-5xl font-black text-foreground/5 italic select-none">
                          {item.step}
                      </div>
                  </Card>
              ))}
              <Card className="rounded-[2rem] bg-primary flex flex-col items-center justify-center p-8 text-center border-none shadow-2xl shadow-primary/20 group cursor-pointer active:scale-95 transition-all">
                  <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center mb-4 shadow-xl">
                      <ArrowRight className="h-8 w-8 text-white group-hover:translate-x-2 transition-transform" />
                  </div>
                  <h3 className="font-black text-white uppercase tracking-widest text-sm">Start the Journey</h3>
                  <p className="text-white/70 text-[10px] uppercase font-bold mt-2 tracking-widest">Activate identity now</p>
                  <Link href="/profile" className="absolute inset-0"><span className="sr-only">Go to Profile</span></Link>
              </Card>
          </div>
        </section>

        {/* The Journey Phases */}
        <section className="space-y-16">
          <div className="text-center space-y-3">
              <h2 className="text-3xl sm:text-5xl font-black font-headline uppercase tracking-tight">The Growth Spectrum</h2>
              <p className="text-muted-foreground font-medium max-w-2xl mx-auto italic text-balance text-center">
                  Strategic phases designed to transform the new creation into an effective laborer in the Lord's harvest.
              </p>
          </div>

          <div className="space-y-24">
              {journeyPhases.map((phase, idx) => (
                  <div key={idx} className="relative">
                      <div className="flex flex-col lg:flex-row gap-10 items-start">
                          <div className="lg:w-1/3 space-y-6 lg:sticky lg:top-32">
                              <div className={cn("h-20 w-20 rounded-[2rem] flex items-center justify-center shadow-2xl border-4 border-background ring-4 ring-primary/10", phase.bgColor)}>
                                  <phase.icon className={cn("h-10 w-10", phase.color)} />
                              </div>
                              <div className="space-y-3">
                                  <h3 className="text-2xl font-black uppercase tracking-tight leading-tight">{phase.title}</h3>
                                  <p className="text-muted-foreground font-medium leading-relaxed italic text-balance">{phase.description}</p>
                              </div>
                              <div className="h-1 w-24 bg-primary/20 rounded-full" />
                          </div>
                          
                          <div className="lg:w-2/3 grid gap-6 sm:grid-cols-2">
                              {phase.items.map((item, i) => (
                                  <Card key={i} className="border-none shadow-md bg-muted/20 hover:bg-muted/30 transition-all rounded-[2.5rem] overflow-hidden group/item border-b-8 border-b-primary/5">
                                      <CardHeader className="p-8 pb-3">
                                          <div className="flex items-center gap-2 mb-3">
                                              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                                              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/80">{item.title}</CardTitle>
                                          </div>
                                      </CardHeader>
                                      <CardContent className="px-8 pb-10">
                                          <p className="text-sm sm:text-base leading-relaxed text-muted-foreground font-medium text-left">
                                              {item.content}
                                          </p>
                                      </CardContent>
                                      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                          <ChevronRight className="h-5 w-5 text-primary/40" />
                                      </div>
                                  </Card>
                              ))}
                          </div>
                      </div>
                  </div>
              ))}
          </div>
        </section>

        <Separator className="opacity-20" />

        {/* Resource Centers Callouts */}
        <section className="space-y-10 px-4 sm:px-0">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-inner">
                  <Store className="h-6 w-6 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-black font-headline uppercase tracking-tight">Provision & Care Services</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <Card className="rounded-[3rem] bg-[#111116] text-white overflow-hidden border-2 border-white/5 shadow-2xl relative group">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <CardHeader className="p-10 relative z-10">
                          <div className="h-12 w-12 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-6 border border-blue-500/20">
                              <Utensils className="h-6 w-6 text-blue-500" />
                          </div>
                          <CardTitle className="text-2xl font-black uppercase tracking-tight leading-tight">Meals Center</CardTitle>
                          <CardDescription className="text-zinc-400 text-sm font-medium mt-2 leading-relaxed text-left">
                              Coordinate physical provision for converts and brethren through verified Kingdom vendors.
                          </CardDescription>
                      </CardHeader>
                      <CardFooter className="p-0 border-t border-white/5 relative z-10">
                          <Button asChild variant="ghost" className="w-full h-16 rounded-none text-blue-400 hover:text-blue-300 hover:bg-white/5 font-black uppercase tracking-widest text-[11px] text-center">
                              <Link href="/marketplace" className="flex items-center justify-center gap-2">
                                  ENTER PROVISION HUB <ChevronRight className="h-4 w-4" />
                              </Link>
                          </Button>
                      </CardFooter>
                  </Card>

                  <Card className="rounded-[3rem] bg-[#111116] text-white overflow-hidden border-2 border-white/5 shadow-2xl relative group">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <CardHeader className="p-10 relative z-10">
                          <div className="h-12 w-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center mb-6 border border-indigo-500/20">
                              <Gift className="h-6 w-6 text-indigo-600" />
                          </div>
                          <CardTitle className="text-2xl font-black uppercase tracking-tight leading-tight">Kindness Center</CardTitle>
                          <CardDescription className="text-zinc-400 text-sm font-medium mt-2 leading-relaxed text-left">
                              Send Bibles, spiritual care packages, and tokens of love to nurture those in the new birth journey.
                          </CardDescription>
                      </CardHeader>
                      <CardFooter className="p-0 border-t border-white/5 relative z-10">
                          <Button asChild variant="ghost" className="w-full h-16 rounded-none text-indigo-400 hover:text-indigo-300 hover:bg-white/5 font-black uppercase tracking-widest text-[11px] text-center">
                              <Link href="/marketplace/gifts" className="flex items-center gap-2">
                                  ENTER KINDNESS HUB <ChevronRight className="h-4 w-4" />
                              </Link>
                          </Button>
                      </CardFooter>
                  </Card>
            </div>
        </section>

        {/* Technical FAQ Section */}
        <section className="space-y-8 bg-muted/20 p-8 sm:p-12 rounded-[3rem] border-2 border-dashed border-muted-foreground/10 text-left">
          <div className="flex items-center gap-3">
              <ShieldAlert className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-black font-headline uppercase tracking-tight">Technical Guardrails</h2>
          </div>
          <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="security-msg" className="border-b border-muted-foreground/10 mb-2">
                  <AccordionTrigger className="hover:no-underline font-bold text-sm sm:text-base text-left py-6">
                      Why do I see a "Google hasn't verified this app" warning?
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground leading-relaxed font-medium pb-6 text-left">
                      <p className="mb-4">
                          This is a standard security precaution for new platforms during their expansion phase. It occurs when accessing services like Contact Sync. You can safely proceed by clicking <strong>"Advanced"</strong> and then <strong>"Go to bornagainglobal.com (unsafe)"</strong>.
                      </p>
                      <p>
                          We are currently undergoing formal verification to ensure a seamless experience for all global believers.
                      </p>
                  </AccordionContent>
              </AccordionItem>
              <AccordionItem value="privacy-ctrl" className="border-b border-muted-foreground/10 mb-2">
                  <AccordionTrigger className="hover:no-underline font-bold text-sm sm:text-base text-left py-6">
                      How is my identity and data protected?
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground leading-relaxed font-medium pb-6 text-left">
                      BornAgain Global employs high-fidelity security rules and encryption. Private details (like phone numbers) are only shared with your explicit consent or within the context of an established Accountability Alliance.
                  </AccordionContent>
              </AccordionItem>
              <AccordionItem value="notifications-info" className="border-b border-muted-foreground/10 mb-2">
                  <AccordionTrigger className="hover:no-underline font-bold text-sm sm:text-base text-left py-6">
                      How do real-time alerts work?
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground leading-relaxed font-medium pb-6 text-left">
                      We use Firebase Cloud Messaging to send mission-critical alerts. Ensure you have accepted notification permissions to stay updated on new orders, crusade calls, and partner nudges.
                  </AccordionContent>
              </AccordionItem>
          </Accordion>
        </section>

        {/* Dynamic Interactive Components */}
        <GuidePageClient />

        {/* Prophetic Closing */}
        <footer className="text-center py-20 border-t bg-muted/5 rounded-[3rem] border-dashed relative overflow-hidden">
          <div className="absolute top-0 left-0 p-12 opacity-5 pointer-events-none">
              <Sparkles className="h-32 w-32 text-primary" />
          </div>
          <blockquote className="max-w-3xl mx-auto px-8 space-y-8 relative z-10">
              <Quote className="h-12 w-12 text-primary opacity-20 mx-auto" />
              <p className="text-xl sm:text-3xl text-muted-foreground font-serif italic leading-relaxed text-center text-balance">
              "The harvest is plentiful, but the laborers are few; therefore pray earnestly to the Lord of the harvest to send out laborers into his harvest."
              </p>
              <footer className="text-center">
                  <cite className="text-sm sm:text-base font-black text-primary uppercase tracking-[0.3em] not-italic">— Matthew 9:37-38</cite>
              </footer>
          </blockquote>
          <div className="mt-16 flex justify-center text-center">
              <Button asChild size="lg" className="h-14 px-12 rounded-full font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 text-center">
                  <Link href="/testimonies">ENTER THE FEED</Link>
              </Button>
          </div>
        </footer>
      </div>
    </AppShell>
  );
}