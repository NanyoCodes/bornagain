'use client';

import React, { useMemo, useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Newspaper, 
  Target, 
  UserPlus, 
  Users, 
  ArrowRight, 
  Sparkles, 
  Flame, 
  Globe, 
  Quote, 
  Loader2, 
  ShieldCheck, 
  Zap, 
  HeartHandshake, 
  Gift, 
  MapPin, 
  Utensils, 
  BookOpen, 
  Gamepad2, 
  Award, 
  Clock, 
  ChevronRight, 
  ChevronDown, 
  Heart, 
  Activity, 
  Check, 
  Map, 
  BookMarked, 
  ShieldAlert, 
  Sun, 
  Compass, 
  Smartphone, 
  TrendingUp,
  Store,
  Package,
  Video,
  Play,
  X,
  History
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { Testimony } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn, safeToDate } from '@/lib/utils';
import { BibleGameCard } from '@/components/testimonies/bible-game-card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

const transformationSteps = [
  {
    title: "The New Birth",
    description: "Experiencing a genuine spiritual rebirth through faith in Jesus Christ.",
    icon: Sparkles,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10"
  },
  {
    title: "Shared Testimony",
    description: "Publishing God's goodness to build the faith of the global community.",
    icon: Newspaper,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10"
  },
  {
    title: "Strategic Care",
    description: "Following up and nurturing converts with intentional Kingdom love.",
    icon: Heart,
    color: "text-rose-500",
    bgColor: "bg-rose-500/10"
  },
  {
    title: "Eternal Impact",
    description: "Multiplying the harvest by mobilizing others into the Great Commission.",
    icon: Target,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10"
  }
];

const historicalMilestones = [
  {
    era: "1st Century",
    title: "The Apostolic Launch",
    description: "The movement began in an Upper Room. 120 individuals, Born Again of the Spirit, transformed the Roman Empire through the word of their testimony.",
    icon: Flame,
    verse: "Acts 2:1-4"
  },
  {
    era: "16th Century",
    title: "The Reformation",
    description: "The recovery of Sola Fide (Faith Alone). The translation of the Word into the common tongue allowed every man to hear the call to be Born Again.",
    icon: BookOpen,
    verse: "Romans 1:17"
  },
  {
    era: "20th Century",
    title: "Azusa & The Revivals",
    description: "A global explosion of Spirit-power. The emphasis on the New Creation and the baptism of the Holy Spirit reached the ends of the earth.",
    icon: Zap,
    verse: "Acts 1:8"
  },
  {
    era: "Today",
    title: "The Digital Frontier",
    description: "Technology meets the Great Commission. BornAgain Global mobilizes the 21st-century workforce to coordinate the final harvest.",
    icon: Globe,
    verse: "Matthew 24:14"
  }
];

const empowermentPrinciples = [
  {
    title: "Divine Authority",
    description: "BornAgain believers operate under the mandate of heaven. We don't just speak; we proclaim with authority given by Christ.",
    verse: "Luke 10:19",
    icon: ShieldCheck,
    color: "text-indigo-500"
  },
  {
    title: "The Spirit Workforce",
    description: "Evangelism is not a solo mission. The Holy Spirit is the CEO of the harvest, and we are His coordinated laborers.",
    verse: "Acts 1:8",
    icon: Users,
    color: "text-blue-500"
  },
  {
    title: "Evidence-Based Faith",
    description: "The world is not looking for arguments; it is looking for evidence. Your shared miracles are the raw proof of God's power.",
    verse: "John 4:48",
    icon: Sparkles,
    color: "text-amber-500"
  },
  {
    title: "Strategic Preservation",
    description: "Every soul won is a legacy to be guarded. We use technology to ensure no new creation is left behind in the field.",
    verse: "Colossians 1:28",
    icon: Target,
    color: "text-emerald-500"
  }
];

function LandingPageInner() {
  const router = useRouter();
  const { user, loading: authLoading } = useUser();
  const firestore = useFirestore();
  const logo = PlaceHolderImages.find((img) => img.id === 'logo');
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/testimonies');
    }
  }, [user, authLoading, router]);

  const testimoniesQuery = useMemo(() => (
    firestore ? query(collection(firestore, 'testimonies'), orderBy('createdAt', 'desc'), limit(3)) : null
  ), [firestore]);
  
  const { data: testimonies, loading: loadingTestimonies } = useCollection<Testimony>(testimoniesQuery);

  if (authLoading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary/30 overflow-x-hidden relative text-left">
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            {logo && (
              <Avatar className="h-10 w-10 border-2 border-primary/20 shadow-sm transition-transform hover:scale-105 active:scale-95">
                <AvatarImage src={logo.imageUrl} alt="BornAgain" className="object-cover" />
                <AvatarFallback>B</AvatarFallback>
              </Avatar>
            )}
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <Button variant="ghost" asChild className="hidden sm:inline-flex font-bold">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild className="rounded-full px-4 font-black tracking-widest uppercase text-[10px] sm:text-xs h-9 shadow-lg shadow-primary/20">
              <Link href="/signup">Join Movement</Link>
            </Button>
          </div>
        </div>
      </nav>

      <main className="flex-grow pt-16">
        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-zinc-950">
          <div className="absolute inset-0 z-0">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-zinc-950 to-zinc-950" />
             <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_50%,rgba(249,116,22,0.4),transparent_50%)]" />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 w-full text-center">
            <div className="max-w-4xl mx-auto space-y-10">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                <div className="flex justify-center mb-6">
                  <Badge className="bg-primary text-primary-foreground px-8 py-2 rounded-full font-black uppercase tracking-[0.3em] text-[10px] shadow-2xl border-none">
                    ESTABLISHING THE NEW CREATION
                  </Badge>
                </div>
                <h1 className="text-5xl sm:text-7xl md:text-9xl font-black font-headline text-white leading-[0.9] tracking-tighter text-balance text-center">
                  Are you <br/><span className="text-primary">Born Again?</span>
                </h1>
                <p className="mt-8 text-sm sm:text-xl text-white/60 font-medium max-w-2xl mx-auto italic leading-relaxed text-pretty">
                  "Truly, truly, I say to you, unless one is born again he cannot see the kingdom of God." — John 3:3
                </p>
              </motion.div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button asChild size="lg" className="h-14 px-12 text-xs font-black rounded-2xl shadow-2xl shadow-primary/30 uppercase tracking-[0.2em] bg-primary hover:bg-primary/90 flex items-center justify-center">
                  <Link href="/signup">I AM READY <ChevronRight className="ml-2 h-5 w-5" /></Link>
                </Button>
                <button 
                  onClick={() => setIsVideoOpen(true)}
                  className="flex items-center gap-4 group p-2 pr-6 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                >
                    <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                        <Play className="h-5 w-5 text-white fill-current ml-1" />
                    </div>
                    <span className="text-white text-[10px] font-black uppercase tracking-widest">Watch the Vision</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* The Why: The Mystery of the New Birth */}
        <section className="py-24 relative overflow-hidden bg-background">
            <div className="absolute top-0 left-0 p-24 opacity-[0.03] pointer-events-none text-primary">
                <Sparkles className="h-[30rem] w-[30rem]" />
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
                <div className="max-w-3xl mx-auto space-y-12">
                    <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="space-y-6">
                        <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-[0.3em] text-[10px] px-6 py-1.5 rounded-full bg-primary/5">
                            THE SPIRITUAL PROTOCOL
                        </Badge>
                        <h2 className="text-4xl sm:text-6xl font-black font-headline uppercase leading-none tracking-tighter">The Mystery of the <br/><span className="text-primary">New Birth.</span></h2>
                        <p className="text-lg sm:text-xl text-muted-foreground font-medium leading-relaxed italic text-balance">
                            In the dark of night, Nicodemus sought a teacher, but Jesus offered him a transformation. 
                            Being Born Again is not a religious label—it is the biological necessity of the Kingdom.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-left">
                        <div className="p-8 rounded-[2.5rem] bg-muted/30 border shadow-inner space-y-4">
                            <h4 className="font-black uppercase tracking-tight text-primary">The Old Self</h4>
                            <p className="text-sm text-muted-foreground font-medium leading-relaxed italic">
                                Living only by the senses, restricted by the history of the flesh, and disconnected from the eternal workforce of the Father.
                            </p>
                        </div>
                        <div className="p-8 rounded-[2.5rem] bg-primary/5 border-2 border-primary/20 shadow-xl space-y-4">
                            <h4 className="font-black uppercase tracking-tight text-primary">The New Creation</h4>
                            <p className="text-sm text-muted-foreground font-medium leading-relaxed italic">
                                Born of the Spirit, operating with divine authority, and integrated into a global Body to coordinate the final harvest.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* History: Lineage of Light */}
        <section className="py-24 bg-[#09090b] text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
                <History className="h-[40rem] w-[40rem] text-primary" />
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="text-center mb-20 space-y-4">
                    <h2 className="text-4xl sm:text-6xl font-black font-headline uppercase tracking-tighter text-center">From Jerusalem to the <br/><span className="text-primary">Digital Frontier.</span></h2>
                    <p className="text-zinc-400 text-lg sm:text-xl max-w-2xl mx-auto italic font-medium text-center">
                        BornAgain Global is the next step in a lineage of faith that has survived empires and defined centuries.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {historicalMilestones.map((item, idx) => (
                        <div key={idx} className="relative group">
                            <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10 h-full flex flex-col items-center text-center space-y-6 transition-all hover:bg-white/10">
                                <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center shadow-2xl">
                                    <item.icon className="h-7 w-7 text-white" />
                                </div>
                                <div className="space-y-2">
                                    <Badge className="bg-primary/20 text-primary border-none font-black text-[10px] tracking-widest mb-2">{item.era}</Badge>
                                    <h4 className="text-lg font-black uppercase tracking-tight">{item.title}</h4>
                                    <p className="text-xs text-zinc-400 leading-relaxed font-medium italic">{item.description}</p>
                                </div>
                                <div className="mt-auto pt-4 flex items-center justify-center gap-2 opacity-40">
                                    <BookMarked className="h-3 w-3" />
                                    <span className="text-[9px] font-black uppercase tracking-widest">{item.verse}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* Tactical Toolkit Section */}
        <section className="py-24 bg-muted/30">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-20 space-y-4">
              <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-[0.3em] text-[10px] px-6 py-1.5 rounded-full bg-primary/5">
                DIGITAL WORKFORCE TOOLKIT
              </Badge>
              <h2 className="text-4xl sm:text-7xl font-black font-headline tracking-tighter uppercase leading-none text-center">Tactical Resources</h2>
              <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto text-pretty font-medium italic text-center">
                Equipping the redeemed to organize the harvest and share God's goodness professionally.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {features.map((feature, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                        <Card className="rounded-[2.5rem] border-none shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full overflow-hidden bg-card/50 backdrop-blur-sm group border-b-8 border-b-primary/5 text-center">
                            <CardHeader className="p-8 pb-4 flex flex-col items-center">
                                <div className={cn("h-14 w-14 rounded-[1.25rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500", feature.bgColor)}>
                                    <feature.icon className={cn("h-7 w-7", feature.color)} />
                                </div>
                                <h3 className="text-xl font-black uppercase tracking-tight leading-tight mt-6 group-hover:text-primary transition-colors">{feature.title}</h3>
                            </CardHeader>
                            <CardContent className="p-8 pb-8 flex-grow">
                                <p className="text-muted-foreground text-sm leading-relaxed font-medium italic">
                                    {feature.description}
                                </p>
                            </CardContent>
                            <CardFooter className="px-8 pb-8 pt-0 mt-auto justify-center">
                                <Button variant="ghost" size="icon" asChild className="rounded-full text-primary hover:bg-primary/5 transition-all group/btn">
                                    <Link href={feature.link}><ArrowRight className="h-5 w-5 transition-transform group-hover/btn:translate-x-1" /></Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    </motion.div>
                ))}
            </div>
          </div>
        </section>

        {/* Global Stats Section */}
        <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute inset-0 grid grid-cols-6 gap-8 rotate-12 -translate-y-1/4">
              {[...Array(24)].map((_, i) => <Globe key={i} className="h-24 w-24" />)}
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                {stats.map((stat, i) => (
                    <div key={i} className="space-y-4">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <stat.icon className="h-6 w-6 opacity-40" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">{stat.label}</span>
                        </div>
                        <p className="text-5xl sm:text-7xl font-black tracking-tighter leading-none">{stat.value}</p>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-80">{stat.desc}</p>
                    </div>
                ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-muted/50 border-t py-20">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <div className="flex flex-col items-center gap-8 mb-16">
            <Link href="/">
              <Avatar className="h-16 w-16 border-2 border-primary/20 shadow-2xl">
                <AvatarImage src={logo?.imageUrl} alt="BornAgain" />
                <AvatarFallback>B</AvatarFallback>
              </Avatar>
            </Link>
            <p className="text-muted-foreground text-sm font-medium max-w-sm italic">
                BornAgain Global is the sanctuary for the new creation. We coordinate the global harvest through technology and shared testimony.
            </p>
          </div>
          
          <div className="h-px w-full bg-muted opacity-50 mb-10" />
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
            <p>© {new Date().getFullYear()} BORNAGAIN GLOBAL • THE HARVEST HUB</p>
            <div className="flex gap-8">
              <Link href="/terms-of-service" className="hover:text-primary transition-colors">Terms</Link>
              <Link href="/privacy-policy" className="hover:text-primary transition-colors">Privacy</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Video Dialog Placeholder */}
      <Dialog open={isVideoOpen} onOpenChange={setIsVideoOpen}>
          <DialogContent className="sm:max-w-4xl p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl bg-black">
              <div className="aspect-video w-full bg-zinc-950 flex flex-col items-center justify-center p-8 text-center">
                  <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                    <Video className="h-10 w-10 text-primary opacity-20" />
                  </div>
                  <h3 className="text-2xl font-black font-headline uppercase tracking-tight text-white">Vision Welcome Video</h3>
                  <p className="text-zinc-500 text-sm max-w-md mx-auto mt-4 italic">
                    Place your high-fidelity welcome video here to greet every seeker and believer entering the platform.
                  </p>
                  <Button variant="outline" className="mt-8 text-white border-white/20 rounded-xl" onClick={() => setIsVideoOpen(false)}>Close Player</Button>
              </div>
          </DialogContent>
      </Dialog>
    </div>
  );
}

export default function LandingPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>}>
            <LandingPageInner />
        </Suspense>
    );
}

