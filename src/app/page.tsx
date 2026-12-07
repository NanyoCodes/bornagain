'use client';

import React, { useMemo, useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Newspaper, 
  Target, 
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
  History, 
  ChevronRight, 
  ChevronDown, 
  Heart, 
  Activity, 
  PlusCircle, 
  PlayCircle, 
  Video, 
  Smartphone, 
  TrendingUp,
  ScrollText,
  X,
  User,
  CheckCircle2,
  Droplets,
  Building2,
  LayoutGrid,
  ShieldAlert,
  Compass
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { Testimony } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { BibleGameCard } from '@/components/testimonies/bible-game-card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { KingdomAdSpot } from '@/components/testimonies/kingdom-ad-spot';

const timelineEvents = [
  {
    year: "1st Century",
    title: "Apostolic Launch",
    description: "The Holy Spirit descends at Pentecost, igniting a global movement. The word of their testimony begins to change the world.",
    icon: Flame,
    color: "text-orange-500",
    bg: "bg-orange-500/10"
  },
  {
    year: "4th Century",
    title: "Empire Transformation",
    description: "Christianity transitions from an underground movement to a global influence, spreading across nations and continents.",
    icon: Globe,
    color: "text-blue-500",
    bg: "bg-blue-500/10"
  },
  {
    year: "16th Century",
    title: "The Great Reformation",
    description: "The Word returns to the hands of the people. Sola Fide (Faith Alone) becomes the battle cry of spiritual restoration.",
    icon: BookOpen,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10"
  },
  {
    year: "20th Century",
    title: "Pentecostal Explosion",
    description: "Global revivals like Azusa Street reaffirm the power of the Holy Spirit and the necessity of the new birth in every believer.",
    icon: Sparkles,
    color: "text-purple-500",
    bg: "bg-purple-500/10"
  },
  {
    year: "21st Century",
    title: "The Digital Frontier",
    description: "BornAgain Global leverages technology to organize the harvest and ensure every new creation is connected to the Kingdom network.",
    icon: Smartphone,
    color: "text-primary",
    bg: "bg-primary/10"
  }
];

const featureSet = [
  {
    title: "NEW CREATION RECORDS",
    description: "Share miracles that confirm your new life. Your testimony is the primary weapon to overcome the world.",
    icon: Newspaper,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    link: "/testimonies",
  },
  {
    title: "Mission Coordination",
    description: "Launch campaigns to reach the lost. Coordinate your workforce to ensure every soul is established.",
    icon: Target,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    link: "/campaigns",
  },
  {
    title: "Victory Circles",
    description: "A sanctuary for transparency. Find community-driven solutions for the hurdles of life.",
    icon: ShieldCheck,
    color: "text-indigo-600",
    bgColor: "bg-indigo-600/10",
    link: "/victory-hub",
  },
  {
    title: "Provision & Care",
    description: "Practical love for the brethren. Coordinate meals and support through verified Kingdom vendors.",
    icon: Utensils,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    link: "/marketplace",
  }
];

const detailedFeatures = [
    {
        title: "The Daily Altar",
        description: "Maintain your spiritual stamina through personalized discipline tracking. Log your prayers, Word study, and fellowship attendance to build a consistent walk with God.",
        icon: Zap,
        stats: "Daily Habit Tracking",
        color: "text-amber-500",
        link: "/growth"
    },
    {
        title: "Accountability Alliance",
        description: "Iron sharpens iron. Connect with spiritual partners to monitor progress, send nudges, and enter the Kingdom Arena for Word-based challenges.",
        icon: HeartHandshake,
        stats: "Peer-to-Peer Growth",
        color: "text-indigo-500",
        link: "/accountability"
    },
    {
        title: "Territory Watch",
        description: "Map out spiritual and physical needs in your region. Report challenges and collaborate with the global workforce to provide Kingdom-based solutions.",
        icon: Globe,
        stats: "Regional Impact Mapping",
        color: "text-primary",
        link: "/territories"
    },
    {
        title: "Kingdom Arena",
        description: "Engage in Word-based crusades and biblical trivia. Sharpen your knowledge of the scriptures through gamified learning and group challenges.",
        icon: Gamepad2,
        stats: "Interactive Scripture",
        color: "text-purple-500",
        link: "/games"
    }
];

function LandingContent() {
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

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary/30 overflow-x-hidden relative text-left">
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            {logo && (
              <Avatar className="h-10 w-10 sm:h-11 sm:w-11 border-2 border-primary/20 shadow-sm transition-transform hover:scale-105 active:scale-95">
                <AvatarImage src={logo.imageUrl} alt="BornAgain" className="object-cover" />
                <AvatarFallback className="font-black">B</AvatarFallback>
              </Avatar>
            )}
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <Button variant="ghost" asChild className="hidden sm:inline-flex font-bold">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild className="rounded-full px-4 font-black tracking-widest uppercase text-[10px] sm:text-xs h-9">
              <Link href="/signup">Join Movement</Link>
            </Button>
          </div>
        </div>
      </nav>

      <main className="flex-grow pt-16">
        <section className="relative h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden bg-zinc-950">
          <div className="absolute inset-0 z-0">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-zinc-950 to-zinc-950" />
             <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_50%,rgba(249,116,22,0.4),transparent_50%)]" />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 w-full text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <Badge className="bg-primary text-primary-foreground mb-6 px-6 py-2 rounded-full font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl">
                ARE YOU BORN AGAIN?
              </Badge>
              <h1 className="text-5xl sm:text-7xl md:text-9xl font-black font-headline text-white leading-[0.9] tracking-tighter text-balance">
                Witness the <br/><span className="text-primary">Greatness of God.</span>
              </h1>
              <p className="mt-8 text-sm sm:text-xl text-white/60 font-medium max-w-2xl mx-auto italic leading-relaxed text-pretty">
                The global sanctuary to share testimonies, win souls, and coordinate the Kingdom workforce.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12">
                <Button asChild size="lg" className="h-14 px-10 text-xs font-black rounded-2xl shadow-2xl shadow-primary/30 uppercase tracking-widest bg-primary hover:bg-primary/90 flex items-center group">
                  <Link href="/signup" className="flex items-center">START YOUR JOURNEY <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
                </Button>
                <Button onClick={() => setIsVideoOpen(true)} variant="outline" size="lg" className="h-14 px-10 text-xs font-bold rounded-2xl bg-white/5 backdrop-blur-md border-white/20 text-white hover:bg-white/10 flex items-center">
                  <PlayCircle className="mr-2 h-5 w-5" /> WATCH THE VISION
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="py-24 relative overflow-hidden bg-background">
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
                <div className="flex flex-col items-center gap-12">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="relative">
                        <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
                        <div className="relative z-10 group cursor-pointer" onClick={() => setIsVideoOpen(true)}>
                            <Avatar className="h-32 w-32 sm:h-48 sm:w-48 border-4 border-background shadow-2xl ring-8 ring-primary/10 transition-transform group-hover:scale-105">
                                <AvatarImage src="https://i.postimg.cc/NMWvPrRn/Born-Again-Sunrise-Emblem.png" alt="BornAgain Vision" className="object-cover" />
                                <AvatarFallback className="font-black bg-primary/10 text-primary">B</AvatarFallback>
                            </Avatar>
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center shadow-2xl">
                                    <PlayCircle className="h-6 w-6 text-white" />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                    <div className="space-y-4 max-w-2xl mx-auto text-left">
                        <h2 className="text-3xl font-black uppercase tracking-tight text-center">The Visionary Welcome</h2>
                        <p className="text-muted-foreground font-medium italic leading-relaxed text-balance text-center">
                            "BornAgain Global was birthed to bridge the gap between spiritual revelation and tactical mobilization. We provide the redeemed a platform to testify and the workforce a framework to organize the final harvest."
                        </p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary text-center">— Nanyo Theophilus, Lead Strategist</p>
                    </div>
                </div>
            </div>
        </section>

        <section className="py-24 relative overflow-hidden bg-muted/30">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(249,116,22,0.05),transparent_50%)]" />
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="space-y-8 text-center lg:text-left">
                        <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-widest text-[10px] px-4 py-1 mx-auto lg:mx-0">The Essential Question</Badge>
                        <h2 className="text-4xl sm:text-6xl font-black font-headline uppercase leading-tight tracking-tighter">Why must I be <span className="text-primary">Born Again?</span></h2>
                        <div className="space-y-6">
                            <div className="relative p-8 rounded-[2.5rem] bg-background border-2 border-dashed border-primary/20 shadow-inner group transition-all hover:bg-muted/10 overflow-hidden text-left">
                                <Quote className="absolute top-4 right-6 h-12 w-12 opacity-5 rotate-12" />
                                <p className="text-lg sm:text-xl font-serif italic leading-relaxed text-muted-foreground relative z-10 text-balance">
                                    "Jesus answered him, 'Truly, truly, I say to you, unless one is born again he cannot see the kingdom of God.' Nicodemus said to him, 'How can a man be born when he is old?'"
                                </p>
                                <p className="text-[10px] font-black uppercase text-primary text-right mt-4 tracking-widest">— John 3:3-4</p>
                            </div>
                            <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                                To be BornAgain is not a religious title—it is a spiritual restart. It is the moment the old nature is exchanged for a new one, making you a citizen of the Kingdom and a laborer in the greatest harvest of all time.
                            </p>
                        </div>
                    </motion.div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Card className="rounded-[2.5rem] border-none shadow-xl bg-card hover:bg-primary/5 transition-colors group p-8 flex flex-col items-center text-center">
                            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 transition-transform">
                                <Sparkles className="h-7 w-7 text-primary" />
                            </div>
                            <h4 className="font-black uppercase tracking-tight mb-2">New Nature</h4>
                            <p className="text-xs text-muted-foreground font-medium">Trading the weight of the past for the power of the Spirit.</p>
                        </Card>
                        <Card className="rounded-[2.5rem] border-none shadow-xl bg-card hover:bg-primary/5 transition-colors group p-8 flex flex-col items-center text-center sm:mt-12">
                            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 transition-transform">
                                <Zap className="h-7 w-7 text-primary" />
                            </div>
                            <h4 className="font-black uppercase tracking-tight mb-2">Kingdom Access</h4>
                            <p className="text-xs text-muted-foreground font-medium">Gaining spiritual eyes to see and ears to hear divine direction.</p>
                        </Card>
                    </div>
                </div>
            </div>
        </section>

        <section className="py-24 bg-background relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="text-center mb-20 space-y-4">
                    <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-[0.4em] text-[10px] px-8 py-2 rounded-full">TACTICAL INTERVENTION</Badge>
                    <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase tracking-tighter leading-none">The Workforce <span className="text-primary">Ecosystem.</span></h2>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto italic font-medium">Professional tools designed to empower every believer for the Great Commission.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {detailedFeatures.map((feature, idx) => (
                        <motion.div 
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className="h-full"
                        >
                            <Card className="rounded-[2.5rem] border shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full bg-card group border-b-8 border-b-primary/5 text-left">
                                <CardHeader className="p-8 pb-4 text-left">
                                    <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner transition-transform group-hover:scale-110", "bg-primary/5")}>
                                        <feature.icon className={cn("h-7 w-7", feature.color)} />
                                    </div>
                                    <CardTitle className="text-xl font-black uppercase tracking-tight group-hover:text-primary transition-colors text-left">{feature.title}</CardTitle>
                                    <Badge variant="secondary" className="w-fit text-[8px] font-black uppercase tracking-widest mt-2">{feature.stats}</Badge>
                                </CardHeader>
                                <CardContent className="px-8 pt-0 flex-grow text-left">
                                    <p className="text-sm text-muted-foreground leading-relaxed font-medium">{feature.description}</p>
                                </CardContent>
                                <CardFooter className="p-8 pt-0 text-left">
                                    <Button asChild variant="ghost" className="w-full h-11 rounded-xl font-black uppercase tracking-widest text-[10px] border border-primary/10 hover:bg-primary/5 group/btn">
                                        <Link href={feature.link} className="flex items-center justify-center gap-2">
                                            EXPLORE <ArrowRight className="h-3 w-3 transition-transform group-hover/btn:translate-x-1" />
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>

        <section className="py-24 bg-zinc-950 text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] flex items-center justify-center">
                <div className="grid grid-cols-4 gap-24 rotate-12">
                    {[...Array(16)].map((_, i) => (
                        <Compass key={i} className="h-48 w-48 text-primary" />
                    ))}
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div className="space-y-12">
                        <div className="space-y-6">
                            <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-[0.4em] text-[10px] px-8 py-2 rounded-full text-center sm:text-left">THE LINEAGE OF LIGHT</Badge>
                            <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase tracking-tighter leading-none text-balance text-left">The History <br/>of the <span className="text-primary">Redeemed.</span></h2>
                            <p className="text-zinc-400 text-lg sm:text-xl leading-relaxed font-medium italic text-left">
                                Tracing the movement of the Spirit from the upper room in Jerusalem to the digital frontier of the 21st century.
                            </p>
                        </div>
                        
                        <div className="space-y-8">
                            <div className="flex gap-6 items-start group text-left">
                                <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors">
                                    <ShieldCheck className="h-6 w-6 text-primary" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-lg font-black uppercase tracking-tight">Preserving Identity</h4>
                                    <p className="text-sm text-zinc-500 font-medium leading-relaxed">
                                        For 2000 years, the testimony of the new creation has been the engine of global transformation. BornAgain Global is the modern ledger for these miracles.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-6 items-start group text-left">
                                <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors">
                                    <LayoutGrid className="h-6 w-6 text-primary" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-lg font-black uppercase tracking-tight">Unified Workforce</h4>
                                    <p className="text-sm text-zinc-500 font-medium leading-relaxed">
                                        The early church thrived because they were organized. We provide the digital structure for modern-day apostles, teachers, and evangelists.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8 relative">
                        <div className="absolute -left-10 top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-primary/10 to-transparent hidden sm:block" />
                        {timelineEvents.map((event, idx) => (
                            <motion.div 
                                key={idx}
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="relative flex flex-col sm:flex-row items-center gap-6 group"
                            >
                                <div className="h-16 w-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl shrink-0 group-hover:border-primary/40 transition-colors relative z-10 text-left">
                                    <event.icon className={cn("h-6 w-6", event.color)} />
                                </div>
                                <div className="flex-1 space-y-2 text-center sm:text-left">
                                    <div className="flex items-center justify-center sm:justify-start gap-3">
                                        <span className={cn("text-[10px] font-black uppercase tracking-widest", event.year === "21st Century" ? "text-primary" : "text-zinc-500")}> {event.year} </span>
                                        <div className="h-px w-8 bg-white/10" />
                                    </div>
                                    <h3 className="text-xl font-black uppercase tracking-tight"> {event.title}</h3>
                                    <p className="text-zinc-400 text-sm leading-relaxed font-medium text-balance"> {event.description}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>

        <section className="py-24 bg-background relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="space-y-10 text-left">
                        <div className="space-y-6">
                            <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px]">THE DISCIPLINE ENGINE</Badge>
                            <h2 className="text-4xl sm:text-6xl font-black font-headline uppercase leading-tight tracking-tighter">Your Altar, <br/>Digitally <span className="text-primary">Secured.</span></h2>
                            <p className="text-lg text-muted-foreground leading-relaxed font-medium text-left">
                                Real growth requires consistency. BornAgain Global provides a private dashboard to track your spiritual habits, Bible study history, and revelations from the Word.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
                            <div className="p-6 rounded-[2rem] bg-muted/20 border border-dashed space-y-4">
                                <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-left"><Zap className="h-5 w-5 text-amber-600" /></div>
                                <h4 className="font-black uppercase tracking-tight text-left">Discipline Streaks</h4>
                                <p className="text-xs text-muted-foreground text-left">Build momentum through daily habits. Your consistency is visualized to keep you motivated.</p>
                            </div>
                            <div className="p-6 rounded-[2rem] bg-muted/20 border border-dashed space-y-4 text-left">
                                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-left"><BookOpen className="h-5 w-5 text-blue-600" /></div>
                                <h4 className="font-black uppercase tracking-tight text-left">Revelation Journal</h4>
                                <p className="text-xs text-muted-foreground text-left">Capture Spirit-led insights as you read. Highlight verses and save notes in your private spiritual archive.</p>
                            </div>
                        </div>

                        <Button asChild size="lg" className="w-full sm:w-auto h-14 px-10 rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-xl shadow-primary/20">
                            <Link href="/growth">VIEW GROWTH DASHBOARD <ArrowRight className="ml-2 h-4 w-4" /></Link>
                        </Button>
                    </motion.div>

                    <div className="relative group text-left">
                        <div className="absolute inset-0 bg-primary/10 rounded-[3rem] blur-3xl group-hover:bg-primary/20 transition-all duration-1000" />
                        <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden relative z-10 p-1">
                            <div className="bg-muted/30 p-10 rounded-[2.8rem] space-y-8 text-left">
                                <div className="flex items-center justify-between text-left">
                                    <div className="space-y-1 text-left">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Personal Stats</p>
                                        <p className="text-2xl font-black uppercase">Spiritual Index</p>
                                    </div>
                                    <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg"><Award className="h-6 w-6 text-white" /></div>
                                </div>
                                
                                <div className="space-y-6 text-left">
                                    <div className="space-y-2 text-left">
                                        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-left">
                                            <span>Bible Study History</span>
                                            <span className="text-primary">85% Complete</span>
                                        </div>
                                        <Progress value={85} className="h-1.5" />
                                    </div>
                                    <div className="space-y-2 text-left">
                                        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-left">
                                            <span>Prayer Consistency</span>
                                            <span className="text-primary">22 Day Streak</span>
                                        </div>
                                        <Progress value={92} className="h-1.5" indicatorClassName="bg-amber-500" />
                                    </div>
                                    <div className="space-y-2 text-left">
                                        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-left">
                                            <span>Mission Impact</span>
                                            <span className="text-primary">12 Souls Won</span>
                                        </div>
                                        <Progress value={60} className="h-1.5" indicatorClassName="bg-emerald-500" />
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-center text-left">
                                    <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full border border-primary/20 text-left">
                                        <CheckCircle2 className="h-4 w-4 text-primary" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Identity Verified</span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </section>

        <section className="py-24 bg-zinc-950 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(249,116,22,0.1),transparent_70%)]" />
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-8 text-left">
                        <div className="space-y-4">
                            <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-[0.3em] text-[10px] px-6">Kingdom Reach</Badge>
                            <h2 className="text-4xl sm:text-6xl font-black font-headline uppercase leading-tight tracking-tighter text-left">Global Vision, <br/>Local <span className="text-primary">Precision.</span></h2>
                            <p className="text-zinc-400 text-lg leading-relaxed font-medium italic text-left">
                                BornAgain Global connects believers across continents while providing hyper-local mission coordination.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-6 text-left">
                            <div className="space-y-2">
                                <p className="text-3xl sm:text-5xl font-black tracking-tighter text-primary">190+</p>
                                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Nations Represented</p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-3xl sm:text-5xl font-black tracking-tighter text-primary">50k+</p>
                                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Harvest Records</p>
                            </div>
                        </div>
                        <Button asChild size="lg" variant="outline" className="w-full sm:w-auto h-14 px-10 rounded-2xl font-black uppercase tracking-widest text-[11px] border-white/20 text-white hover:bg-white/10">
                            <Link href="/territories">EXPLORE GLOBAL MAP</Link>
                        </Button>
                    </div>
                    <div className="w-full text-left">
                        <KingdomAdSpot type="business" />
                    </div>
                </div>
            </div>
        </section>

        <section className="py-24 bg-muted/30">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-20 space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4"
              >
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Core Modules</span>
              </motion.div>
              <h2 className="text-4xl sm:text-7xl font-black font-headline tracking-tight uppercase text-balance">The Tactical Sanctuary</h2>
              <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto text-pretty font-medium italic text-center">
                Equipping you to testify and organize the harvest with professional intentionality.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {featureSet.map((feature, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="h-full"
                    >
                        <Card className="rounded-[2.5rem] border-none shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full overflow-hidden bg-card/50 backdrop-blur-sm group border-b-8 border-b-primary/5 text-left">
                            <CardHeader className="p-8 pb-4 flex flex-col items-center text-center">
                                <div className={cn("h-16 w-16 rounded-[1.5rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500", feature.bgColor)}>
                                    <feature.icon className={cn("h-8 w-8", feature.color)} />
                                </div>
                                <h3 className="text-xl font-black uppercase tracking-tight leading-tight mt-6 group-hover:text-primary transition-colors text-center">{feature.title}</h3>
                            </CardHeader>
                            <CardContent className="p-8 pb-8 flex-grow text-center text-left">
                                <p className="text-sm text-muted-foreground leading-relaxed font-medium text-center">{feature.description}</p>
                            </CardContent>
                            <CardFooter className="px-8 pb-8 mt-auto justify-center">
                                <Button variant="ghost" size="icon" asChild className="rounded-full text-primary hover:bg-primary/5 transition-all group/btn h-12 w-12 border">
                                    <Link href={feature.link}>
                                        <ArrowRight className="h-5 w-5 transition-transform group-hover/btn:translate-x-1" />
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    </motion.div>
                ))}
            </div>
          </div>
        </section>

        <section className="py-24 bg-background relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
                <div className="max-w-3xl mx-auto space-y-12">
                    <div className="space-y-6 text-center">
                        <Badge className="bg-purple-600/10 text-purple-600 border-purple-600/20 px-6 py-2 rounded-full font-black uppercase tracking-[0.3em] text-[10px]">KINGDOM INTERACTIVE</Badge>
                        <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase leading-none tracking-tighter text-center">Sharpen Your <span className="text-primary">Spirit.</span></h2>
                        <p className="text-lg text-muted-foreground leading-relaxed font-medium italic text-center">
                            Experience a fragment of the Kingdom Arena. The full game allows you to challenge partners and coordinate fellowship-wide crusades.
                        </p>
                    </div>
                    <BibleGameCard />
                    <Button asChild size="lg" className="w-full sm:w-auto h-16 px-12 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30">
                        <Link href="/games">ENTER FULL ARENA <ChevronRight className="ml-2 h-5 w-5" /></Link>
                    </Button>
                </div>
            </div>
        </section>

        <section className="py-24 relative overflow-hidden bg-muted/30">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-10 text-center lg:text-left">
                <div className="space-y-6">
                  <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-widest text-[10px] px-4 py-1 mx-auto lg:mx-0">The Proclamation Altar</Badge>
                  <h2 className="text-4xl sm:text-7xl font-black font-headline leading-tight uppercase tracking-tighter text-balance">Witness the <br/><span className="text-primary">Glory Hub.</span></h2>
                  <p className="text-muted-foreground text-lg sm:text-xl leading-relaxed italic font-medium max-w-md mx-auto lg:mx-0">
                    Read how believers worldwide are experiencing the manifest power of God.
                  </p>
                </div>
                
                <div className="flex justify-center lg:justify-start">
                    <Button asChild size="lg" variant="outline" className="w-full sm:w-auto h-14 rounded-full font-black border-primary/20 text-primary hover:bg-primary/5 px-12 uppercase tracking-widest shadow-xl">
                        <Link href="/testimonies">VIEW GLOBAL FEED</Link>
                    </Button>
                </div>
              </div>

              <div className="space-y-6">
                {loadingTestimonies ? (
                  <div className="flex justify-center py-12"><Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" /></div>
                ) : (
                  testimonies?.map((t, idx) => (
                    <motion.div 
                        key={t.id} 
                        initial={{ opacity: 0, x: 20 }} 
                        whileInView={{ opacity: 1, x: 0 }} 
                        viewport={{ once: true }} 
                        transition={{ delay: idx * 0.1 }}
                        className="text-left"
                    >
                        <Card className="rounded-[2.5rem] border-none shadow-xl bg-card/80 backdrop-blur-sm group hover:bg-primary/[0.02] transition-colors overflow-hidden border-l-4 border-l-primary/20 text-left">
                            <CardContent className="p-8 flex gap-6 text-left">
                                <Quote className="h-10 w-10 text-primary opacity-10 shrink-0 mt-1 text-left" />
                                <div className="min-w-0 flex-1 text-left">
                                    <p className="text-sm sm:text-lg italic text-muted-foreground line-clamp-3 leading-relaxed mb-6 font-medium text-left">
                                        "{t.content}"
                                    </p>
                                    <div className="flex items-center gap-4 text-left">
                                        <Avatar className="h-12 w-12 border-2 border-background shadow-md shrink-0 text-left">
                                            <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary uppercase text-center flex items-center justify-center h-full w-full"> {t.authorFirstName?.charAt(0)}{t.authorLastName?.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0 flex-1 text-left">
                                            <p className="text-[11px] font-black uppercase tracking-tight truncate text-left">{t.authorFirstName} {t.authorLastName?.charAt(0)}.</p>
                                            <p className="text-[9px] font-bold text-primary uppercase tracking-widest truncate text-left">{t.category}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="py-32 bg-primary text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute inset-0 grid grid-cols-6 gap-8 rotate-12 -translate-y-1/4">
              {[...Array(24)].map((_, i) => <Globe key={i} className="h-32 w-32" />)}
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
            <div className="max-w-4xl mx-auto space-y-12">
              <h2 className="text-5xl sm:text-8xl font-black font-headline leading-[0.8] uppercase tracking-tighter text-balance text-center"> Ready to join the <br/>Kingdom Network? </h2>
              <p className="text-xl sm:text-3xl text-primary-foreground/90 font-medium leading-relaxed italic text-pretty text-center"> 
                Whether you are a personal mobilizer, a church leader, or a corporate partner, BornAgain Global is your tactical sanctuary for the harvest.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-6 text-left">
                <Button asChild size="lg" className="h-20 px-16 text-xl font-black bg-white text-primary hover:bg-zinc-100 rounded-3xl shadow-2xl uppercase tracking-widest group w-full sm:w-auto">
                  <Link href="/signup" className="flex items-center gap-3">JOIN NOW <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-2" /></Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-muted/10 border-t py-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-24 opacity-[0.02] pointer-events-none">
            <ShieldCheck className="h-96 w-96 text-primary" />
        </div>
        <div className="max-w-7xl mx-auto px-8 relative z-10 text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-16 mb-16 text-left">
            <div className="col-span-1 sm:col-span-2 space-y-8 text-left">
              <Link href="/" className="flex items-center gap-2">
                {logo && (
                  <Avatar className="h-16 w-16 border-2 border-primary/20 shadow-xl">
                    <AvatarImage src={logo.imageUrl} alt="BornAgain" className="object-cover" />
                    <AvatarFallback>B</AvatarFallback>
                  </Avatar>
                )}
              </Link>
              <p className="text-muted-foreground text-base max-w-sm font-medium leading-relaxed italic text-left">
                BornAgain Global is the digital sanctuary for believers to share the greatness of Jesus Christ while strategically organizing the global harvest.
              </p>
            </div>
            <div className="space-y-6 text-left">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Sanctuary</h4>
              <ul className="space-y-4">
                <li><Link href="/testimonies" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left">Miracle Feed</Link></li>
                <li><Link href="/campaigns" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left">Mission Hub</Link></li>
                <li><Link href="/growth" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left">Daily Altar</Link></li>
                <li><Link href="/fellowships" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left">Directory</Link></li>
              </ul>
            </div>
            <div className="space-y-6 text-left">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Ministry</h4>
              <ul className="space-y-4">
                <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left">The Vision</Link></li>
                <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left">Connect</Link></li>
                <li><Link href="/terms-of-service" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left">Terms</Link></li>
                <li><Link href="/privacy-policy" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left">Privacy</Link></li>
              </ul>
            </div>
          </div>
          <div className="h-px w-full bg-muted opacity-50 mb-12" />
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/40">
            <p>© {new Date().getFullYear()} BORN AGAIN GLOBAL. BUILT FOR THE GREAT COMMISSION.</p>
            <div className="flex items-center gap-6">
                <Link href="/guide" className="hover:text-primary transition-colors">Documentation</Link>
                <Link href="/contact" className="hover:text-primary transition-colors">Support</Link>
            </div>
          </div>
        </div>
      </footer>

      <Dialog open={isVideoOpen} onOpenChange={setIsVideoOpen}>
        <DialogContent className="sm:max-w-4xl p-0 overflow-hidden rounded-[3rem] border-none shadow-2xl bg-black">
            <div className="sr-only">
                <DialogHeader>
                    <DialogTitle>Visionary Welcome</DialogTitle>
                    <DialogDescription>A welcome message for the new creation.</DialogDescription>
                </DialogHeader>
            </div>
            <div className="aspect-video w-full bg-zinc-900 flex items-center justify-center relative">
                <div className="text-center space-y-6 p-12">
                    <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto border-2 border-primary/20 animate-pulse">
                        <Video className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="text-3xl font-black uppercase text-white tracking-widest">Visionary Archive</h3>
                    <p className="text-zinc-500 text-base max-w-md mx-auto italic font-medium">
                        The full cinematic vision of BornAgain Global is currently being rendered in our Kingdom studios. Check back soon for the global premiere.
                    </p>
                    <Button variant="outline" className="text-white border-white/20 rounded-2xl h-12 px-10 font-black uppercase tracking-widest" onClick={() => setIsVideoOpen(false)}>Close Player</Button>
                </div>
                <Button variant="ghost" size="icon" className="absolute top-6 right-6 text-white hover:bg-white/10 rounded-full" onClick={() => setIsVideoOpen(false)}>
                    <X className="h-8 w-8" />
                </Button>
            </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function LandingPage() {
    return (
        <Suspense fallback={
            <div className="flex min-h-screen items-center justify-center bg-background">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        }>
            <LandingContent />
        </Suspense>
    );
}