'use client';

import React, { useMemo, useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
  X,
  User,
  CheckCircle2,
  Droplets,
  Building2,
  LayoutGrid,
  ShieldAlert,
  Compass,
  Briefcase,
  Store,
  Package,
  Info,
  HandHeart,
  Search,
  Lock,
  Sword,
  Trophy,
  Star,
  Sun,
  Palette,
  Flag,
  HandHelping,
  ClipboardList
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
import { KingdomAdSpot } from '@/components/testimonies/kingdom-ad-spot';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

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

const bornAgainStatements = [
  {
    title: "A Supernatural Exchange",
    text: "The new birth is the supernatural exchange of a stony heart for a heart of flesh, pulsing with the eternal life of Christ.",
    icon: Heart,
    color: "text-rose-500"
  },
  {
    title: "Celestial Citizenship",
    text: "To be born again is to stop being a product of your earthly genealogy and start being a citizen of the Kingdom of Heaven.",
    icon: Globe,
    color: "text-blue-500"
  },
  {
    title: "Eternal Illumination",
    text: "The word 'BornAgain' is an invitation to a life where your past is buried and your future is illuminated by the glory of God.",
    icon: Sun,
    color: "text-amber-500"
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
        description: "Maintain your spiritual stamina through personalized discipline tracking. Log your prayers, Word study, and fellowship attendance.",
        icon: Zap,
        stats: "Daily Habit Tracking",
        color: "text-amber-500",
        link: "/growth"
    },
    {
        title: "Accountability Alliance",
        description: "Iron sharpens iron. Connect with spiritual partners to monitor progress, send nudges, and enter the Kingdom Arena.",
        icon: HeartHandshake,
        stats: "Peer-to-Peer Growth",
        color: "text-indigo-500",
        link: "/accountability"
    },
    {
        title: "Territory Watch",
        description: "Map out spiritual and physical needs in your region. Report challenges and collaborate for solutions.",
        icon: Globe,
        stats: "Regional Impact Mapping",
        color: "text-primary",
        link: "/territories"
    },
    {
        title: "Kingdom Arena",
        description: "Engage in Word-based crusades and biblical trivia. Sharpen your knowledge through gamified challenges.",
        icon: Gamepad2,
        stats: "Interactive Scripture",
        color: "text-purple-500",
        link: "/games"
    }
];

const resourceCenters = [
    {
        title: "Meals Center",
        description: "Coordinate physical provision for converts and brethren through verified Kingdom vendors.",
        icon: Utensils,
        color: "text-blue-500",
        bg: "bg-blue-500/10",
        link: "/marketplace",
        action: "Enter Provision Hub"
    },
    {
        title: "Kindness Center",
        description: "Send Bibles, spiritual care packages, and tokens of love to nurture those in the new birth journey.",
        icon: Gift,
        color: "text-indigo-600",
        bg: "bg-indigo-600/10",
        link: "/marketplace/gifts",
        action: "Enter Kindness Hub"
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

  if (authLoading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-left">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary/30 overflow-x-hidden relative text-left">
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity text-left">
            {logo && (
              <Avatar className="h-10 w-10 sm:h-11 sm:w-11 border-2 border-primary/20 shadow-sm transition-transform hover:scale-105 active:scale-95">
                <AvatarImage src={logo.imageUrl} alt="BornAgain" className="object-cover" />
                <AvatarFallback className="font-black font-serif">B</AvatarFallback>
              </Avatar>
            )}
          </Link>
          <div className="flex items-center gap-2 sm:gap-4 text-left">
            <Button variant="ghost" asChild className="hidden sm:inline-flex font-bold text-left">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild className="rounded-full px-4 font-black tracking-widest uppercase text-[10px] sm:text-xs h-9 text-left">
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
          <div className="relative z-10 max-w-7xl mx-auto px-6 w-full text-center text-left">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <Badge className="bg-primary text-primary-foreground mb-6 px-6 py-2 rounded-full font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl text-center">
                ARE YOU BORN AGAIN?
              </Badge>
              <h1 className="text-5xl sm:text-7xl md:text-9xl font-black font-headline text-white leading-[0.9] tracking-tighter text-balance text-center">
                Witness the <br/><span className="text-primary">Greatness of God.</span>
              </h1>
              <p className="mt-8 text-sm sm:text-xl text-white/60 font-medium max-w-2xl mx-auto italic leading-relaxed text-pretty text-center text-left">
                The global sanctuary to share testimonies, win souls, and coordinate the Kingdom workforce.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12 text-left">
                <Button asChild size="lg" className="h-14 px-10 text-xs font-black rounded-2xl shadow-2xl shadow-primary/30 uppercase tracking-widest bg-primary hover:bg-primary/90 flex items-center group text-left">
                  <Link href="/signup" className="flex items-center">START YOUR JOURNEY <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
                </Button>
                <Button onClick={() => setIsVideoOpen(true)} variant="outline" size="lg" className="h-14 px-10 text-xs font-bold rounded-2xl bg-white/5 backdrop-blur-md border-white/20 text-white hover:bg-white/10 flex items-center text-left">
                  <PlayCircle className="mr-2 h-5 w-5" /> WATCH THE VISION
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Proclamation Grid Section */}
        <section className="py-24 relative overflow-hidden bg-background text-left">
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left">
                <div className="text-center mb-16 space-y-4 text-left">
                    <div className="flex items-center justify-center gap-2 mb-2 text-left text-left">
                        <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                        <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">Kingdom Revelation</span>
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-black font-headline uppercase tracking-tighter leading-none text-center text-left">A New <span className="text-primary">Creation Identity.</span></h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                    {bornAgainStatements.map((statement, idx) => (
                        <motion.div 
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className="h-full text-left"
                        >
                            <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden group hover:scale-[1.02] transition-all duration-500 flex flex-col h-full border-t-8 border-t-primary/20 text-left">
                                <CardContent className="p-8 sm:p-12 space-y-6 text-left flex flex-col items-center text-center h-full">
                                    <div className={cn("h-16 w-16 rounded-[1.5rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform bg-primary/5", statement.color)}>
                                        <statement.icon className="h-8 w-8" />
                                    </div>
                                    <div className="space-y-4 flex-grow text-center text-left">
                                        <h3 className="text-lg font-black uppercase tracking-widest text-primary text-center">{statement.title}</h3>
                                        <div className="relative text-left">
                                            <Quote className="h-8 w-8 text-primary opacity-5 absolute -top-4 -left-4" />
                                            <p className="text-base sm:text-lg font-serif italic text-muted-foreground leading-relaxed text-center text-balance relative z-10">
                                                "{statement.text}"
                                            </p>
                                        </div>
                                    </div>
                                    <div className="h-1 w-12 bg-primary/20 rounded-full" />
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>

        {/* Feature Grid Section */}
        <section className="py-24 relative overflow-hidden bg-muted/30 text-left">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(249,116,22,0.05),transparent_50%)]" />
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left">
                <div className="text-center mb-20 space-y-4">
                  <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-[0.4em] text-[10px] px-8 py-2 rounded-full text-center">CORE ECOSYSTEM</Badge>
                  <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase tracking-tighter leading-none text-center">The Tactical <span className="text-primary">Sanctuary.</span></h2>
                  <p className="text-muted-foreground text-lg max-w-2xl mx-auto italic font-medium text-center text-left">Equipping the Body for professional mission intervention.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
                    {featureSet.map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            className="h-full text-left"
                        >
                            <Card className="rounded-[2.5rem] border-none shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full overflow-hidden bg-card group border-b-8 border-b-primary/5 text-left">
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

        {/* Detailed Workforce Section */}
        <section className="py-24 bg-background relative overflow-hidden text-left">
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
                    {detailedFeatures.map((feature, idx) => (
                        <motion.div 
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className="h-full text-left"
                        >
                            <Card className="rounded-[2.5rem] border shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full bg-card group border-b-8 border-b-primary/5 text-left">
                                <CardHeader className="p-8 pb-4 text-left">
                                    <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner transition-transform group-hover:scale-110", "bg-primary/5")}>
                                        <feature.icon className={cn("h-7 w-7", feature.color)} />
                                    </div>
                                    <CardTitle className="text-xl font-black uppercase tracking-tight group-hover:text-primary transition-colors text-left">{feature.title}</CardTitle>
                                    <Badge variant="secondary" className="w-fit text-[8px] font-black uppercase tracking-widest mt-2"> {feature.stats}</Badge>
                                </CardHeader>
                                <CardContent className="px-8 pt-0 flex-grow text-left">
                                    <p className="text-sm text-muted-foreground leading-relaxed font-medium text-left">{feature.description}</p>
                                </CardContent>
                                <CardFooter className="p-8 pt-0">
                                    <Button asChild variant="ghost" className="w-full h-11 rounded-xl font-black uppercase tracking-widest text-[10px] border border-primary/10 hover:bg-primary/5 group/btn text-left">
                                        <Link href={feature.link} className="flex items-center justify-center gap-2 text-left">
                                            EXPLORE HUB <ArrowRight className="h-3 w-3 transition-transform group-hover/btn:translate-x-1" />
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>

        {/* Global Harvest History Section */}
        <section className="py-24 bg-zinc-950 text-white relative overflow-hidden text-left">
            <div className="absolute inset-0 opacity-[0.03] flex items-center justify-center">
                <div className="grid grid-cols-4 gap-24 rotate-12">
                    {[...Array(16)].map((_, i) => (
                        <Compass key={i} className="h-48 w-48 text-primary" />
                    ))}
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left text-left">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center text-left text-left">
                    <div className="space-y-12 text-left text-left">
                        <div className="space-y-6 text-left text-left text-left">
                            <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-[0.4em] text-[10px] px-8 py-2 rounded-full text-center sm:text-left mx-auto sm:mx-0">THE LINEAGE OF LIGHT</Badge>
                            <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase tracking-tighter leading-none text-balance text-left text-left">The History <br/>of the <span className="text-primary">Redeemed.</span></h2>
                            <p className="text-zinc-400 text-lg sm:text-xl leading-relaxed font-medium italic text-left">
                                Tracing the movement of the Spirit from the upper room in Jerusalem to the digital frontier of the 21st century.
                            </p>
                        </div>
                        
                        <div className="space-y-8 text-left">
                            <div className="flex gap-6 items-start group text-left">
                                <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors text-left text-left text-left text-left">
                                    <ShieldCheck className="h-6 w-6 text-primary" />
                                </div>
                                <div className="space-y-1 text-left text-left text-left">
                                    <h4 className="text-lg font-black uppercase tracking-tight text-left text-left">Preserving Identity</h4>
                                    <p className="text-sm text-zinc-500 font-medium leading-relaxed text-left text-left text-left text-left">
                                        For 2000 years, the testimony of the new creation has been the engine of global transformation. BornAgain Global is the modern ledger for these miracles.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-6 items-start group text-left">
                                <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors text-left text-left text-left text-left text-left">
                                    <LayoutGrid className="h-6 w-6 text-primary" />
                                </div>
                                <div className="space-y-1 text-left text-left text-left text-left">
                                    <h4 className="text-lg font-black uppercase tracking-tight text-left text-left text-left">Unified Workforce</h4>
                                    <p className="text-sm text-zinc-500 font-medium leading-relaxed text-left text-left text-left text-left text-left">
                                        The early church thrived because they were organized. We provide the digital structure for modern-day apostles, teachers, and evangelists.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8 relative text-left text-left">
                        <div className="absolute -left-10 top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-primary/10 to-transparent hidden sm:block text-left" />
                        {timelineEvents.map((event, idx) => (
                            <motion.div 
                                key={idx}
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="relative flex flex-col sm:flex-row items-center gap-6 group text-left"
                            >
                                <div className="h-16 w-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl shrink-0 group-hover:border-primary/40 transition-colors relative z-10 text-left text-left text-left">
                                    <event.icon className={cn("h-6 w-6", event.color)} />
                                </div>
                                <div className="flex-1 space-y-2 text-center sm:text-left text-left text-left text-left">
                                    <div className="flex items-center justify-center sm:justify-start gap-3 text-left text-left">
                                        <span className={cn("text-[10px] font-black uppercase tracking-widest text-left", event.year === "21st Century" ? "text-primary" : "text-zinc-500")}> {event.year} </span>
                                        <div className="h-px w-8 bg-white/10" />
                                    </div>
                                    <h3 className="text-xl font-black uppercase tracking-tight text-center sm:text-left text-left text-left text-left"> {event.title}</h3>
                                    <p className="text-zinc-400 text-sm leading-relaxed font-medium text-balance text-center sm:text-left text-left text-left text-left"> {event.description}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>

        {/* Covenant Love Section */}
        <section className="py-24 bg-background relative overflow-hidden text-left">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(249,116,22,0.03),transparent_60%)]" />
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left">
                <div className="flex flex-col lg:flex-row items-center gap-16 text-left">
                    <div className="flex-1 space-y-8 text-left">
                        <Badge className="bg-rose-500/10 text-rose-500 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px] text-left text-left">THE COVENANT HEART</Badge>
                        <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase leading-none tracking-tighter text-left text-left">Sacrificial <span className="text-rose-600">Love.</span></h2>
                        <p className="text-lg text-muted-foreground font-medium leading-relaxed italic text-balance text-left text-left text-left">
                            Follow-up is not a task; it is the ultimate expression of Covenant Love. We provide the tools to ensure that when a soul enters the light, they are never left alone.
                        </p>
                        <div className="flex items-start gap-4 p-6 rounded-3xl bg-rose-500/5 border-2 border-dashed border-rose-500/20 shadow-inner text-left text-left text-left">
                            <Quote className="h-8 w-8 text-rose-600 shrink-0 opacity-40 text-left text-left" />
                            <p className="text-sm text-rose-800 font-medium leading-relaxed italic text-left text-left text-left text-left">
                                "By this everyone will know that you are my disciples, if you love one another." — John 13:35
                            </p>
                        </div>
                    </div>
                    <div className="flex-1 grid grid-cols-2 gap-4 text-left text-left">
                        <div className="space-y-4 pt-12 text-left text-left">
                            <div className="aspect-[3/4] bg-primary/10 rounded-[2.5rem] border-2 border-dashed border-primary/20 flex items-center justify-center p-8 text-center group hover:bg-primary/20 transition-all text-left text-left">
                                <div className="space-y-2 text-left text-left">
                                    <HandHelping className="h-10 w-10 text-primary mx-auto mb-2 text-left text-left text-left" />
                                    <p className="text-xs font-black uppercase tracking-widest text-center text-left text-left">Nurturing Touch</p>
                                </div>
                            </div>
                            <div className="aspect-square bg-muted/10 rounded-[2.5rem] border border-muted-foreground/10 flex items-center justify-center p-8 text-center text-left text-left text-left">
                                <div className="space-y-2 text-left text-left text-left">
                                    <Users className="h-10 w-10 text-muted-foreground mx-auto mb-2 text-left text-left text-left text-left" />
                                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground text-center text-left text-left text-left">Shared Burden</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4 text-left text-left text-left">
                            <div className="aspect-square bg-muted/10 rounded-[2.5rem] border border-muted-foreground/10 flex items-center justify-center p-8 text-center text-left text-left text-left text-left">
                                <div className="space-y-2 text-left text-left text-left text-left text-left text-left">
                                    <HeartHandshake className="h-10 w-10 text-muted-foreground mx-auto mb-2 text-left text-left text-left text-left text-left" />
                                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground text-center text-left text-left text-left text-left">Unity Bond</p>
                                </div>
                            </div>
                            <div className="aspect-[3/4] bg-indigo-500/10 rounded-[2.5rem] border-2 border-dashed border-indigo-500/20 flex items-center justify-center p-8 text-center group hover:bg-indigo-500/20 transition-all text-left text-left text-left text-left">
                                <div className="space-y-2 text-left text-left text-left text-left text-left text-left">
                                    <ShieldCheck className="h-10 w-10 text-indigo-400 mx-auto mb-2 text-left text-left text-left text-left" />
                                    <p className="text-xs font-black uppercase tracking-widest text-indigo-500 text-center text-left text-left text-left text-left">Eternal Safety</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* Unshakeable Trust Section */}
        <section className="py-24 bg-muted/30 relative overflow-hidden text-left">
            <div className="max-w-7xl mx-auto px-6 text-left text-left">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center text-left text-left">
                    <div className="order-2 lg:order-1 relative text-left text-left">
                        <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl opacity-20 -z-10 text-left text-left text-left text-left text-left" />
                        <Card className="rounded-[3rem] border-none shadow-2xl bg-zinc-950 overflow-hidden p-10 sm:p-16 space-y-8 text-left text-left">
                             <div className="flex items-center gap-3 text-left text-left">
                                <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 text-left text-left text-left text-left">
                                    <ShieldCheck className="h-7 w-7 text-white text-left text-left text-left text-left text-left" />
                                </div>
                                <div className="space-y-0.5 text-left text-left text-left text-left">
                                    <h4 className="text-lg font-black text-white uppercase tracking-tight text-left text-left text-left text-left">The Trust Protocol</h4>
                                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.3em] text-left text-left text-left text-left text-left">Kingdom Standard Security</p>
                                </div>
                             </div>
                             <ul className="space-y-6 text-left text-left text-left">
                                {[
                                    { t: "Identity Integrity", d: "Verified accounts ensure that every testimony and record is truthful.", i: User },
                                    { t: "Privacy Sanctuary", d: "Your private logs and struggles remain confidential by choice.", i: Lock },
                                    { t: "Global Credibility", d: "Strategic mobilization requires data you can rely on for the mission.", i: Globe }
                                ].map((p, i) => (
                                    <li key={i} className="flex gap-4 items-start group text-left text-left text-left text-left text-left">
                                        <div className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors text-left text-left text-left text-left text-left text-left">
                                            <p.i className="h-4 w-4 text-primary text-left text-left text-left text-left text-left" />
                                        </div>
                                        <div className="space-y-1 text-left text-left text-left text-left">
                                            <p className="font-bold text-zinc-200 text-sm uppercase tracking-widest text-left text-left text-left text-left text-left">{p.t}</p>
                                            <p className="text-xs text-zinc-500 font-medium leading-relaxed text-left text-left text-left text-left text-left">{p.d}</p>
                                        </div>
                                    </li>
                                ))}
                             </ul>
                        </Card>
                    </div>
                    <div className="order-1 lg:order-2 space-y-8 text-left text-left text-left">
                        <Badge className="bg-indigo-500/10 text-indigo-500 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px] text-left text-left text-left">DIVINE INTEGRITY</Badge>
                        <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase leading-none tracking-tighter text-left text-left text-left">Unshakeable <br/><span className="text-indigo-600">Trust.</span></h2>
                        <p className="text-lg text-muted-foreground font-medium leading-relaxed italic text-balance text-left text-left text-left text-left text-left">
                            In a digital world, trust is our most valuable spiritual currency. BornAgain Global is engineered with high-fidelity security rules to protect your identity while magnifying the Glory of God.
                        </p>
                        <Button asChild variant="outline" className="h-12 rounded-xl font-black uppercase tracking-widest text-[10px] border-indigo-500/20 text-indigo-600 hover:bg-indigo-500/5 text-left text-left text-left">
                            <Link href="/privacy-policy" className="text-left text-left text-left text-left">OUR SECURITY COVENANT</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>

        {/* Territory Watch Section */}
        <section className="py-24 bg-background relative overflow-hidden text-left">
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left text-left text-left">
                <div className="flex flex-col lg:flex-row gap-16 items-center text-left text-left text-left">
                    <div className="flex-1 space-y-10 text-left text-left">
                        <div className="space-y-6 text-left text-left text-left text-left">
                            <Badge className="bg-indigo-500/10 text-indigo-500 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px] text-left text-left">
                                TERRITORIAL INTERVENTION
                            </Badge>
                            <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase leading-[0.9] tracking-tighter text-balance text-left text-left text-left">
                                Occupy Your <br/><span className="text-indigo-600">Territory.</span>
                            </h2>
                            <p className="text-lg text-muted-foreground font-medium leading-relaxed italic text-balance text-left text-left text-left text-left">
                                Every city has a unique spiritual climate. Use Territory Watch to map regional hurdles—from physical lack to spiritual blindness—and coordinate solutions with the global Body.
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left text-left">
                            <div className="p-6 rounded-[2rem] bg-indigo-500/5 border border-dashed border-indigo-500/20 space-y-4 text-left text-left">
                                <div className="h-10 w-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg text-left text-left text-left text-left">
                                    <Target className="h-5 w-5 text-white text-left text-left text-left text-left text-left" />
                                </div>
                                <h4 className="font-black uppercase tracking-tight text-indigo-700 text-left text-left text-left">Precision Mapping</h4>
                                <p className="text-xs text-muted-foreground leading-relaxed text-left text-left text-left">Pinpoint specific areas requiring intervention. From safety concerns to unreached pockets, mapping leads to action.</p>
                            </div>
                            <div className="p-6 rounded-[2rem] bg-emerald-500/5 border border-dashed border-emerald-500/20 space-y-4 text-left text-left text-left">
                                <div className="h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg text-left text-left text-left text-left text-left">
                                    <ShieldCheck className="h-5 w-5 text-white text-left text-left text-left text-left text-left" />
                                </div>
                                <h4 className="font-black uppercase tracking-tight text-emerald-700 text-left text-left text-left text-left">Kingdom Logistics</h4>
                                <p className="text-xs text-muted-foreground leading-relaxed text-left text-left text-left text-left">Mobilize resources and workforce for physical needs like infrastructure, medical aid, and welfare.</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 w-full max-w-lg text-left">
                        <Card className="rounded-[3rem] border-none shadow-2xl bg-indigo-600 text-white overflow-hidden p-8 sm:p-12 relative group cursor-pointer active:scale-[0.98] transition-transform text-left text-left">
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform text-left">
                                <Globe className="h-48 w-48 rotate-12 text-left text-left" />
                            </div>
                            <CardHeader className="p-0 mb-8 relative z-10 text-left text-left text-left">
                                <CardTitle className="text-3xl font-black font-headline uppercase leading-tight text-left text-left text-left">Map the <br/>Harvest Field</CardTitle>
                                <CardDescription className="text-indigo-100 font-medium mt-2 text-left text-left text-left">Enter the regional station to report or solve challenges.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-0 mb-10 relative z-10 text-left text-left text-left">
                                <ul className="space-y-4 text-left text-left">
                                    <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-left text-left"><CheckCircle2 className="h-5 w-5 text-indigo-300 text-left text-left" /> Real-time reports</li>
                                    <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-left text-left text-left"><CheckCircle2 className="h-5 w-5 text-indigo-300 text-left text-left" /> Regional Workforce</li>
                                    <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-widest text-left text-left text-left"><CheckCircle2 className="h-5 w-5 text-indigo-300 text-left text-left text-left" /> Evidence-based Solutions</li>
                                </ul>
                            </CardContent>
                            <CardFooter className="p-0 relative z-10 text-left text-left">
                                <Button asChild variant="ghost" className="w-full h-14 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-black uppercase tracking-widest border border-white/20 text-left text-left">
                                    <Link href="/territories" className="text-left text-left">VIEW TERRITORIES <ArrowRight className="ml-3 h-5 w-5 text-left text-left" /></Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    </div>
                </div>
            </div>
        </section>

        {/* Witnessing Roles Section */}
        <section className="py-24 bg-muted/20 relative overflow-hidden text-left">
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left text-left">
                <div className="flex flex-col lg:flex-row items-center gap-16 text-left text-left">
                    <div className="flex-1 space-y-8 text-left text-left">
                        <Badge className="bg-primary/10 text-primary px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px] text-left text-left text-left">EVIDENCE PROTOCOL</Badge>
                        <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase leading-none tracking-tighter text-left text-left text-left">Choose Your <br/><span className="text-primary">Voice.</span></h2>
                        <p className="text-lg text-muted-foreground font-medium leading-relaxed italic text-balance text-left text-left text-left text-left">
                            The Kingdom is established on the mouths of witnesses. Whether you are the one who received the miracle or the one who saw it happen, your voice is a weapon.
                        </p>
                    </div>
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 w-full text-left text-left">
                        <Card className="rounded-[2.5rem] bg-card border shadow-xl p-8 space-y-6 group hover:border-primary/20 transition-all text-left text-left">
                            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform text-left text-left">
                                <User className="h-7 w-7 text-primary text-left text-left text-left text-left" />
                            </div>
                            <div className="space-y-2 text-left text-left">
                                <h3 className="text-xl font-black uppercase tracking-tight text-left text-left">The Beneficiary</h3>
                                <p className="text-sm text-muted-foreground font-medium leading-relaxed text-left text-left text-left text-left text-left">
                                    Share God's goodness directly from your life. Post your personal miracles and let the Body of Christ celebrate with you.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary/60 text-left text-left">
                                <CheckCircle2 className="h-3.5 w-3.5 text-left text-left" /> PERSONAL PROCLAMATION
                            </div>
                        </Card>
                        <Card className="rounded-[2.5rem] bg-card border shadow-xl p-8 space-y-6 group hover:border-primary/20 transition-all text-left text-left">
                            <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform text-left text-left text-left">
                                <Users className="h-7 w-7 text-indigo-600 text-left text-left text-left text-left" />
                            </div>
                            <div className="space-y-2 text-left text-left">
                                <h3 className="text-xl font-black uppercase tracking-tight text-left text-left text-left">The Witness</h3>
                                <p className="text-sm text-muted-foreground font-medium leading-relaxed text-left text-left text-left text-left text-left">
                                    Establish the truth of a miracle you observed. Your confirmation builds the "Cloud of Witnesses" and solidifies Kingdom evidence.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-indigo-600/60 text-left text-left text-left">
                                <ShieldCheck className="h-3.5 w-3.5 text-left text-left text-left" /> COLLECTIVE VERIFICATION
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </section>

        {/* Global Kingdom Culture Section */}
        <section className="py-24 bg-background relative overflow-hidden text-left">
            <div className="absolute top-0 right-0 p-24 opacity-[0.02] pointer-events-none text-primary text-left text-left">
                <Globe className="h-96 w-96 text-left text-left" />
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left text-left text-left">
                <div className="flex flex-col lg:flex-row gap-16 items-center text-left text-left text-left">
                    <div className="flex-1 space-y-10 text-left text-left">
                        <div className="space-y-6 text-left text-left text-left">
                            <Badge className="bg-emerald-500/10 text-emerald-600 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px] text-left text-left">GLOBAL CITIZENRY</Badge>
                            <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase leading-none tracking-tighter text-left text-left text-left">Peoples <br/>& <span className="text-emerald-600">Culture.</span></h2>
                            <p className="text-lg text-muted-foreground font-medium leading-relaxed italic text-balance text-left text-left text-left text-left">
                                BornAgain Global is the digital meeting point for every nation, tribe, and tongue. We celebrate the unique cultural expressions of the Body of Christ while remaining unified under one Lord.
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-left text-left">
                            <div className="p-6 rounded-[2rem] bg-muted/20 space-y-2 border border-dashed text-left text-left">
                                <Flag className="h-6 w-6 text-primary opacity-40 mb-2 text-left text-left text-left" />
                                <h4 className="font-black uppercase tracking-widest text-[10px] text-left text-left">National Stations</h4>
                                <p className="text-[10px] text-muted-foreground leading-relaxed font-medium text-left text-left">Localized hubs to address specific territorial needs.</p>
                            </div>
                            <div className="p-6 rounded-[2rem] bg-muted/20 space-y-2 border border-dashed text-left text-left">
                                <Palette className="h-6 w-6 text-primary opacity-40 mb-2 text-left text-left text-left" />
                                <h4 className="font-black uppercase tracking-widest text-[10px] text-left text-left">Kingdom Art</h4>
                                <p className="text-[10px] text-muted-foreground leading-relaxed font-medium text-left text-left">Creative expressions of faith from across the globe.</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 w-full max-w-lg text-left">
                        <div className="relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl border-4 border-background text-left text-left">
                            <Image 
                                src="https://i.postimg.cc/KYfp4GHc/images-(7).jpg" 
                                alt="Global Cultures" 
                                fill 
                                className="object-cover text-left text-left" 
                                unoptimized
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/60 to-transparent flex flex-col justify-end p-10 text-left text-left text-left">
                                <p className="text-white font-black text-2xl uppercase tracking-tighter leading-none text-left text-left">Unified in <br/>Diversity.</p>
                                <p className="text-emerald-100 text-xs font-medium mt-2 italic text-left text-left">A global movement with a local heartbeat.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* Kingdom Welfare & Community Care Section */}
        <section className="py-24 bg-muted/30 relative overflow-hidden text-left">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_100%,rgba(59,130,246,0.05),transparent_50%)]" />
             <div className="max-w-7xl mx-auto px-6 relative z-10 text-left text-left">
                <div className="flex flex-col lg:flex-row-reverse gap-16 items-center text-left text-left">
                    <div className="flex-1 space-y-8 text-left text-left">
                        <Badge className="bg-blue-500/10 text-blue-600 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px] text-left text-left">KINGDOM WELFARE</Badge>
                        <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase leading-none tracking-tighter text-left text-left text-left">Welfare & <br/><span className="text-blue-600">Community Care.</span></h2>
                        <p className="text-lg text-muted-foreground font-medium leading-relaxed italic text-balance text-left text-left text-left text-left">
                            Elevate community life by ensuring no one goes without. Our specialized centers facilitate physical support for converts and brethren through an organized, accountable system.
                        </p>
                        
                        <div className="space-y-6 text-left text-left">
                            {[
                                { title: "Registry of Needs", desc: "Maintain a strategic database of those requiring physical assistance within your harvest field.", icon: ClipboardList, color: "text-blue-600", bg: "bg-blue-500/10" },
                                { title: "Verified Kingdom Vendors", desc: "Coordinate provisions through registered Christian businesses within the platform.", icon: Store, color: "text-indigo-600", bg: "bg-indigo-500/10" },
                            ].map((item, i) => (
                                <div key={i} className="flex gap-5 items-start text-left text-left">
                                    <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 border shadow-inner transition-transform hover:scale-110 text-left", item.bg)}>
                                        <item.icon className={cn("h-6 w-6", item.color)} />
                                    </div>
                                    <div className="space-y-1 text-left text-left">
                                        <h4 className="font-black uppercase tracking-tight text-sm text-foreground text-left text-left">{item.title}</h4>
                                        <p className="text-xs text-muted-foreground leading-relaxed text-left text-left">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full text-left text-left">
                         <Card className="rounded-[2.5rem] bg-blue-500 text-white overflow-hidden border-none shadow-xl group cursor-pointer active:scale-[0.98] transition-all h-64 text-left text-left">
                            <CardHeader className="p-8 text-left text-left text-left">
                                <Utensils className="h-10 w-10 text-blue-100 mb-4 text-left text-left text-left" />
                                <CardTitle className="text-2xl font-black uppercase tracking-tight text-left text-left">Meals <br/>Center</CardTitle>
                                <CardDescription className="text-blue-100/70 text-xs font-medium mt-2 text-left text-left">Direct provision to souls won.</CardDescription>
                            </CardHeader>
                            <Link href="/marketplace" className="absolute inset-0" />
                            <div className="absolute bottom-4 right-8 opacity-20 group-hover:translate-x-2 transition-transform text-left text-left"><ArrowRight className="h-8 w-8 text-left text-left" /></div>
                         </Card>

                         <Card className="rounded-[2.5rem] bg-indigo-600 text-white overflow-hidden border-none shadow-xl group cursor-pointer active:scale-[0.98] transition-all h-64 text-left text-left">
                            <CardHeader className="p-8 text-left text-left text-left">
                                <Gift className="h-10 w-10 text-indigo-100 mb-4 text-left text-left text-left" />
                                <CardTitle className="text-2xl font-black uppercase tracking-tight text-left text-left">Kindness <br/>Center</CardTitle>
                                <CardDescription className="text-indigo-100/70 text-xs font-medium mt-2 text-left text-left">Gifts for spiritual nurturing.</CardDescription>
                            </CardHeader>
                            <Link href="/marketplace/gifts" className="absolute inset-0" />
                            <div className="absolute bottom-4 right-8 opacity-20 group-hover:translate-x-2 transition-transform text-left text-left"><ArrowRight className="h-8 w-8 text-left text-left" /></div>
                         </Card>
                    </div>
                </div>
             </div>
        </section>

        {/* History of Evangelism Section */}
        <section className="py-24 bg-zinc-950 text-white relative overflow-hidden text-left">
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left text-left">
                <div className="flex flex-col items-center gap-12 text-left text-left">
                    <div className="text-center space-y-4 max-w-3xl text-left text-left text-left">
                        <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-[0.4em] text-[10px] px-8 py-2 rounded-full text-center text-left text-left">GREAT COMMISSION LEGACY</Badge>
                        <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase tracking-tighter leading-none text-center text-left text-left">The Engine of <br/><span className="text-primary">Transformation.</span></h2>
                        <p className="text-zinc-400 text-lg leading-relaxed font-medium italic text-balance mx-auto text-center text-left text-left">
                            Soul-winning has always been the heartbeat of the Kingdom. From the early house churches to modern-day revivals, the proclamation of Jesus Christ remains the only solution for humanity.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left text-left">
                        {[
                            { t: "Apostolic Zeal", d: "Early believers spread the Word with irrefutable miracle evidence.", i: Flame },
                            { t: "Modern Revival", d: "Continuing the work of great soul-winners throughout history.", i: Sparkles },
                            { t: "The Final Harvest", d: "Organizing the global workforce for the final move of God.", i: Target }
                        ].map((h, i) => (
                            <Card key={i} className="rounded-[2.5rem] bg-white/5 border border-white/10 shadow-2xl flex flex-col items-center text-center p-8 sm:p-12 hover:bg-white/10 transition-all duration-500 text-left text-left text-left">
                                <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 mb-6 text-left text-left text-left">
                                    <h.i className="h-8 w-8 text-white text-left text-left text-left" />
                                </div>
                                <h3 className="text-xl font-black uppercase tracking-tight mb-3 text-left text-left text-left">{h.t}</h3>
                                <p className="text-sm text-zinc-500 font-medium leading-relaxed italic text-left text-left text-left">{h.d}</p>
                            </Card>
                        ))}
                    </div>
                    
                    <div className="pt-12 text-center w-full text-left text-left text-left">
                        <div className="h-px bg-white/10 w-full mb-12 text-left text-left" />
                        <blockquote className="max-w-2xl mx-auto space-y-6 text-left text-left">
                            <Quote className="h-10 w-10 text-primary opacity-30 mx-auto text-left text-center text-left" />
                            <p className="text-2xl sm:text-4xl font-black uppercase tracking-tighter leading-tight italic text-center text-left text-left">
                                "The harvest is plentiful, but the laborers are few."
                            </p>
                            <cite className="block text-[10px] font-bold text-primary uppercase tracking-[0.4em] not-italic text-center text-left text-left">— Matthew 9:37</cite>
                        </blockquote>
                    </div>
                </div>
            </div>
        </section>

        {/* Provision Hub Quick Links */}
        <section className="py-24 bg-background px-4 sm:px-0 text-left">
          <div className="max-w-7xl mx-auto px-6 text-left text-left text-left">
            <div className="flex items-center gap-3 mb-12 justify-center sm:justify-start text-left text-left text-left">
              <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-inner text-left text-left text-left text-left">
                  <Store className="h-6 w-6 text-blue-500 text-left text-left text-left" />
              </div>
              <h2 className="text-2xl sm:text-4xl font-black font-headline uppercase tracking-tight text-left text-left text-left">Provision & Care Services</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-left text-left text-left">
                {resourceCenters.map((center, i) => (
                    <Card key={i} className="rounded-[3rem] bg-[#111116] text-white overflow-hidden border-2 border-white/5 shadow-2xl relative group text-left text-left text-left">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 text-left text-left text-left" />
                        <CardHeader className="p-10 relative z-10 text-left text-left text-left">
                            <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center mb-6 border border-white/10 text-left text-left text-left", center.bg)}>
                                <center.icon className={cn("h-6 w-6 text-left text-left text-left", center.color)} />
                            </div>
                            <CardTitle className="text-2xl font-black uppercase tracking-tight leading-tight text-left text-left text-left">{center.title}</CardTitle>
                            <CardDescription className="text-zinc-400 text-sm font-medium mt-2 leading-relaxed text-left text-left text-left text-left">
                                {center.description}
                            </CardDescription>
                        </CardHeader>
                        <CardFooter className="p-0 border-t border-white/5 relative z-10 text-left text-left text-left">
                            <Button asChild variant="ghost" className="w-full h-16 rounded-none text-primary hover:bg-white/5 font-black uppercase tracking-widest text-[11px] text-center text-left text-left text-left">
                                <Link href={center.link} className="flex items-center justify-center gap-2 text-left text-left text-left">
                                    {center.action} <ChevronRight className="h-4 w-4 text-left text-left text-left" />
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
          </div>
        </section>

        {/* Global Miracle Feed Section */}
        <section className="py-24 relative overflow-hidden bg-muted/30 text-left">
          <div className="max-w-7xl mx-auto px-6 text-left text-left text-left">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center text-left text-left text-left text-left">
              <div className="space-y-10 text-center lg:text-left text-left text-left text-left text-left">
                <div className="space-y-6 text-left text-left text-left text-left text-left text-left">
                  <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-widest text-[10px] px-4 py-1 mx-auto lg:mx-0 text-center text-left text-left text-left">The Proclamation Altar</Badge>
                  <h2 className="text-4xl sm:text-7xl font-black font-headline leading-tight uppercase tracking-tighter text-balance text-left text-center sm:text-left text-left text-left text-left text-left">Witness the <br/><span className="text-primary">Glory Hub.</span></h2>
                  <p className="text-muted-foreground text-lg sm:text-xl leading-relaxed italic font-medium max-md mx-auto lg:mx-0 text-center sm:text-left text-left text-left text-left text-left text-left">
                    Read how believers worldwide are experiencing the manifest power of God.
                  </p>
                </div>
                
                <div className="flex justify-center lg:justify-start text-left text-left text-left text-left">
                    <Button asChild size="lg" variant="outline" className="w-full sm:auto h-14 rounded-full font-black border-primary/20 text-primary hover:bg-primary/5 px-12 uppercase tracking-widest shadow-xl text-left text-left text-left text-left">
                        <Link href="/testimonies" className="text-left text-left text-left text-left">VIEW GLOBAL FEED</Link>
                    </Button>
                </div>
              </div>

              <div className="space-y-6 text-left text-left text-left text-left">
                {loadingTestimonies ? (
                  <div className="flex justify-center py-12 text-left text-left text-left text-left"><Loader2 className="h-12 w-12 animate-spin text-primary opacity-20 text-left text-left text-left text-left text-left" /></div>
                ) : (
                  testimonies?.map((t, idx) => (
                    <motion.div 
                        key={t.id} 
                        initial={{ opacity: 0, x: 20 }} 
                        whileInView={{ opacity: 1, x: 0 }} 
                        viewport={{ once: true }} 
                        transition={{ delay: idx * 0.1 }}
                        className="text-left text-left text-left text-left"
                    >
                        <Card className="rounded-[2.5rem] border-none shadow-xl bg-card/80 backdrop-blur-sm group hover:bg-primary/[0.02] transition-colors overflow-hidden border-l-4 border-l-primary/20 text-left text-left text-left text-left">
                            <CardContent className="p-8 flex gap-6 text-left text-left text-left text-left">
                                <Quote className="h-10 w-10 text-primary opacity-10 shrink-0 mt-1 text-left text-left text-left text-left" />
                                <div className="min-w-0 flex-1 text-left text-left text-left text-left text-left">
                                    <p className="text-sm sm:text-lg italic text-muted-foreground line-clamp-3 leading-relaxed mb-6 font-medium text-left text-left text-left text-left">
                                        "{t.content}"
                                    </p>
                                    <div className="flex items-center gap-4 text-left text-left text-left text-left">
                                        <Avatar className="h-12 w-12 border-2 border-background shadow-md shrink-0 text-left text-left text-left text-left">
                                            <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary uppercase text-center flex items-center justify-center h-full w-full text-left text-left text-left text-left"> {t.authorFirstName?.charAt(0)}{t.authorLastName?.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0 flex-1 text-left text-left text-left text-left">
                                            <p className="text-[11px] font-black uppercase tracking-tight truncate text-left text-left text-left text-left">{t.authorFirstName} {t.authorLastName?.charAt(0)}.</p>
                                            <p className="text-[9px] font-bold text-primary uppercase tracking-widest truncate text-left text-left text-left text-left">{t.category}</p>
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

        {/* Global CTA Section */}
        <section className="py-32 bg-primary text-primary-foreground relative overflow-hidden text-left">
          <div className="absolute inset-0 opacity-10 pointer-events-none text-left text-left">
            <div className="absolute inset-0 grid grid-cols-6 gap-8 rotate-12 -translate-y-1/4 text-left text-left text-left">
              {[...Array(24)].map((_, i) => <Globe key={i} className="h-32 w-32 text-left text-left text-left" />)}
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-6 text-center relative z-10 text-left text-left text-left">
            <div className="max-w-4xl mx-auto space-y-12 text-left text-left text-left">
              <h2 className="text-5xl sm:text-8xl font-black font-headline leading-[0.8] uppercase tracking-tighter text-balance text-center text-left text-left text-left"> Ready to join the <br/>Kingdom Network? </h2>
              <p className="text-xl sm:text-3xl text-primary-foreground/90 font-medium leading-relaxed italic text-pretty text-center text-left text-left text-left text-left"> 
                Whether you are a personal mobilizer, a church leader, or a corporate partner, BornAgain Global is your tactical sanctuary for the harvest.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-6 text-left text-left text-left text-left text-left text-left">
                <Button asChild size="lg" className="h-20 px-16 text-xl font-black bg-white text-primary hover:bg-zinc-100 rounded-3xl shadow-2xl uppercase tracking-widest group w-full sm:w-auto text-center text-left text-left text-left text-left text-left">
                  <Link href="/signup" className="flex items-center gap-3 justify-center text-center text-left text-left text-left text-left text-left">JOIN NOW <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-2 text-left text-left text-left text-left" /></Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-muted/10 border-t py-24 relative overflow-hidden text-left">
        <div className="absolute top-0 right-0 p-24 opacity-[0.02] pointer-events-none text-left text-left">
            <ShieldCheck className="h-96 w-96 text-primary text-left text-left text-left" />
        </div>
        <div className="max-w-7xl mx-auto px-8 relative z-10 text-left text-left text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-16 mb-16 text-left text-left text-left">
            <div className="col-span-1 sm:col-span-2 space-y-8 text-left text-left text-left">
              <Link href="/" className="flex items-center gap-2 text-left text-left text-left">
                {logo && (
                  <Avatar className="h-16 w-16 border-2 border-primary/20 shadow-xl text-left text-left text-left">
                    <AvatarImage src={logo.imageUrl} alt="BornAgain" className="object-cover text-left text-left text-left" />
                    <AvatarFallback className="text-left font-black font-serif text-left text-left">B</AvatarFallback>
                  </Avatar>
                )}
              </Link>
              <p className="text-muted-foreground text-base max-w-sm font-medium leading-relaxed italic text-left text-left text-left">
                BornAgain Global is the digital sanctuary for believers to share the greatness of Jesus Christ while strategically organizing the global harvest.
              </p>
            </div>
            <div className="space-y-6 text-left text-left text-left">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary text-left text-left text-left">Sanctuary</h4>
              <ul className="space-y-4 text-left text-left text-left">
                <li><Link href="/testimonies" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left text-left text-left">Miracle Feed</Link></li>
                <li><Link href="/campaigns" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left text-left text-left">Mission Hub</Link></li>
                <li><Link href="/growth" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left text-left text-left">Daily Altar</Link></li>
                <li><Link href="/fellowships" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left text-left text-left">Directory</Link></li>
              </ul>
            </div>
            <div className="space-y-6 text-left text-left text-left">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary text-left text-left text-left">Ministry</h4>
              <ul className="space-y-4 text-left text-left text-left">
                <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left text-left text-left">The Vision</Link></li>
                <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left text-left text-left">Connect</Link></li>
                <li><Link href="/terms-of-service" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left text-left text-left">Terms</Link></li>
                <li><Link href="/privacy-policy" className="text-sm text-muted-foreground hover:text-primary transition-colors font-bold uppercase tracking-widest text-left text-left text-left">Privacy</Link></li>
              </ul>
            </div>
          </div>
          <div className="h-px w-full bg-muted opacity-50 mb-12 text-left text-left text-left" />
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/40 text-left text-left text-left text-left">
            <p className="text-left text-left text-left">© {new Date().getFullYear()} BORN AGAIN GLOBAL. BUILT FOR THE GREAT COMMISSION.</p>
            <div className="flex items-center gap-6 text-left text-left text-left text-left">
                <Link href="/guide" className="hover:text-primary transition-colors text-left text-left text-left text-left">Documentation</Link>
                <Link href="/contact" className="hover:text-primary transition-colors text-left text-left text-left text-left">Support</Link>
            </div>
          </div>
        </div>
      </footer>

      <Dialog open={isVideoOpen} onOpenChange={setIsVideoOpen}>
        <DialogContent className="sm:max-w-4xl p-0 overflow-hidden rounded-[2rem] sm:rounded-[3rem] border-none shadow-2xl bg-black">
            <div className="sr-only">
                <DialogHeader>
                    <DialogTitle>Visionary Welcome</DialogTitle>
                    <DialogDescription>A welcome message for the new creation.</DialogDescription>
                </DialogHeader>
            </div>
            <div className="aspect-video w-full bg-zinc-900 flex items-center justify-center relative text-left">
                <div className="text-center space-y-4 sm:space-y-8 p-6 sm:p-16 text-left text-center text-center">
                    <div className="h-16 w-16 sm:h-28 sm:w-28 rounded-full bg-primary/10 flex items-center justify-center mx-auto border-2 border-primary/20 animate-pulse text-left text-center text-center text-center">
                        <Video className="h-6 w-6 sm:h-12 sm:w-12 text-primary text-center text-center" />
                    </div>
                    <div className="space-y-2 sm:space-y-4 text-center text-left text-center text-center">
                        <h3 className="text-xl sm:text-4xl font-black uppercase text-white tracking-[0.1em] sm:tracking-widest text-center text-center text-center">Visionary Archive</h3>
                        <p className="text-zinc-500 text-xs sm:text-lg max-w-md mx-auto italic font-medium leading-relaxed text-balance text-center text-center text-center">
                            The full cinematic vision of BornAgain Global is currently being rendered in our Kingdom studios. Check back soon for the global premiere.
                        </p>
                    </div>
                    <Button 
                        variant="outline" 
                        className="text-white border-white/20 rounded-2xl h-10 sm:h-14 px-8 sm:px-12 font-black uppercase tracking-widest text-[10px] sm:text-xs transition-all active:scale-95 text-center mx-auto text-center text-center" 
                        onClick={() => setIsVideoOpen(false)}
                    >
                        CLOSE PLAYER
                    </Button>
                </div>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-4 right-4 sm:top-8 sm:right-8 text-white hover:bg-white/10 rounded-full h-10 w-10 sm:h-12 sm:w-12 text-left" 
                    onClick={() => setIsVideoOpen(false)}
                >
                    <X className="h-6 w-6 sm:h-8 sm:w-8 text-left" />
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
            <div className="flex min-screen items-center justify-center bg-background text-left">
                <Loader2 className="h-12 w-12 animate-spin text-primary text-left text-left" />
            </div>
        }>
            <LandingContent />
        </Suspense>
    );
}
