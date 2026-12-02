'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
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
  History, 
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
  Package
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

const features = [
  {
    title: "NEW CREATION TESTIMONIES",
    description: "Share the miracles that confirm your new life. Your testimony is the evidence of being BornAgain, encouraging others to seek the light.",
    icon: Newspaper,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    link: "/testimonies",
  },
  {
    title: "Kingdom Missions",
    description: "Launch campaigns to bring others into the family. Coordinate your workforce to ensure every soul is nurtured into a deep relationship with Christ.",
    icon: Target,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    link: "/campaigns",
  },
  {
    title: "Strategic Territories",
    description: "Identify regional hurdles to the Gospel. Connect with the global Body to provide Kingdom solutions for specific lands and cities.",
    icon: Map,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    link: "/territories",
  },
  {
    title: "Victory Circles",
    description: "A sanctuary for transparency. Find community-driven solutions for the struggles that keep believers from walking in their full power.",
    icon: ShieldCheck,
    color: "text-indigo-600",
    bgColor: "bg-indigo-600/10",
    link: "/victory-hub",
  },
  {
    title: "Provision Hub",
    description: "Practical love for the brethren. Coordinate physical support and meals through verified Kingdom vendors for those in the new birth journey.",
    icon: Utensils,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    link: "/marketplace",
  },
  {
    title: "Kindness Center",
    description: "Tokens of love. Send Bibles, spiritual care packages, and gifts to nurture the souls you have lead to being BornAgain.",
    icon: Gift,
    color: "text-purple-600",
    bgColor: "bg-purple-600/10",
    link: "/marketplace/gifts",
  },
  {
    title: "The Daily Altar",
    description: "Walk in the Spirit daily. Track your Prayer and Word study habits to stay equipped for the Great Commission.",
    icon: Zap,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    link: "/growth",
  },
  {
    title: "Identity Alliance",
    description: "Partner with other BornAgain believers for high-fidelity growth and mutual accountability in the Kingdom.",
    icon: HeartHandshake,
    color: "text-blue-600",
    bgColor: "bg-blue-600/10",
    link: "/accountability",
  }
];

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

const stats = [
    { label: "Global Presence", value: "190+ Nations", desc: "One Body, One Spirit", icon: Globe },
    { label: "New Life Velocity", value: "UNLIMITED", desc: "Redeemed Daily", icon: Flame },
    { label: "Love Index", value: "Infinite", desc: "The Bond of Perfection", icon: HeartHandshake },
];

export default function LandingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useUser();
  const firestore = useFirestore();
  const logo = PlaceHolderImages.find((img) => img.id === 'logo');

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
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity text-left">
            {logo && (
              <div className="relative group text-left">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-lg animate-pulse group-hover:bg-primary/30 transition-colors" />
                <Avatar className="h-10 w-10 sm:h-11 sm:w-11 border-2 border-primary/20 shadow-sm transition-transform hover:scale-105 active:scale-95 relative z-10">
                  <AvatarImage src={logo.imageUrl} alt="BornAgain Global Logo" className="object-cover" />
                  <AvatarFallback className="font-black">B</AvatarFallback>
                </Avatar>
              </div>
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

      <main className="flex-grow pt-16 text-left">
        {/* Hero Section */}
        <section className="relative min-h-screen min-h-dvh flex items-center justify-center overflow-hidden bg-zinc-950 text-left">
          <div className="absolute inset-0 z-0">
             <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-zinc-950 to-zinc-950" />
             <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_50%,rgba(249,116,22,0.4),transparent_50%)]" />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-6 w-full text-center text-left">
            <div className="max-w-4xl mx-auto space-y-8">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                <div className="flex justify-center mb-6">
                  <Badge className="bg-primary text-primary-foreground px-8 py-2 rounded-full font-black uppercase tracking-[0.3em] text-[10px] shadow-2xl shadow-primary/40 border-none ring-4 ring-primary/10">
                    ESTABLISHING THE NEW CREATION
                  </Badge>
                </div>
                <h1 className="text-5xl sm:text-7xl md:text-9xl font-black font-headline text-white leading-[0.9] tracking-tighter text-balance text-center">
                  Are you <br/><span className="text-primary">Born Again?</span>
                </h1>
                <h2 className="text-white/80 text-sm sm:text-lg md:text-2xl block mt-8 uppercase tracking-widest font-black px-4 text-center">
                   The Digital Sanctuary for Global Evangelism.
                </h2>
                <p className="mt-8 text-sm sm:text-xl text-white/60 font-medium max-w-2xl mx-auto italic leading-relaxed text-pretty text-center">
                  "Truly, truly, I say to you, unless one is born again he cannot see the kingdom of God." — John 3:3
                </p>
              </motion.div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
                <Button asChild size="lg" className="h-14 px-12 text-xs font-black rounded-2xl shadow-2xl shadow-primary/30 uppercase tracking-[0.2em] bg-primary hover:bg-primary/90 flex items-center justify-center text-center group">
                  <Link href="/signup" className="flex items-center">I AM READY <ChevronRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" /></Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-14 px-12 text-xs font-bold rounded-2xl bg-white/5 backdrop-blur-md border-white/10 text-white hover:bg-white/10 flex items-center justify-center text-center">
                  <Link href="/about">THE VISION</Link>
                </Button>
              </div>
            </div>
          </div>
          
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-30 animate-bounce text-center">
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white">Scroll to Explore</span>
            <ChevronDown className="h-4 w-4 text-white" />
          </div>
        </section>

        {/* Path to Impact Section */}
        <section className="py-24 relative overflow-hidden bg-background border-b text-left">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(249,116,22,0.05),transparent_50%)]" />
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="text-center mb-20 space-y-4">
              <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-[0.3em] text-[10px] px-6 py-1.5 rounded-full bg-primary/5">
                TRANSFORMATION ARCHITECTURE
              </Badge>
              <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase tracking-tighter leading-none text-balance text-center">
                The Path to <span className="text-primary">Impact.</span>
              </h2>
              <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto italic font-medium text-balance text-center">
                From the moment of rebirth to the multiplication of the harvest, BornAgain guides every spiritual milestone.
              </p>
            </div>
            
            <div className="relative">
              {/* Connector line for desktop */}
              <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-primary/20 to-transparent -translate-y-1/2" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative z-10">
                {transformationSteps.map((step, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.15, duration: 0.8 }}
                    className="relative group"
                  >
                    <div className="relative p-10 rounded-[3rem] bg-card border shadow-xl hover:shadow-2xl transition-all duration-500 text-center flex flex-col h-full border-b-8 border-b-primary/10 overflow-hidden">
                      <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                         <step.icon className="h-24 w-24 text-primary" />
                      </div>
                      
                      <div className={cn(
                        "h-20 w-20 rounded-[1.75rem] mx-auto mb-8 flex items-center justify-center shadow-2xl bg-background border-4 border-muted/20 relative z-10 transition-transform group-hover:scale-110 duration-500",
                        step.color
                      )}>
                        <step.icon className="h-10 w-10" />
                        <div className={cn("absolute -inset-2 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity", step.bgColor.replace('/10', '/30'))} />
                      </div>

                      <div className="space-y-4 relative z-10">
                        <h4 className="font-black uppercase tracking-tight text-2xl leading-tight group-hover:text-primary transition-colors text-center">{step.title}</h4>
                        <p className="text-sm sm:text-base text-muted-foreground font-medium leading-relaxed italic text-pretty text-center">{step.description}</p>
                      </div>

                      <div className="mt-8 pt-6 border-t border-dashed relative z-10">
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/40 group-hover:text-primary transition-colors">
                           MILESTONE 0{idx + 1}
                        </span>
                      </div>
                    </div>
                    
                    {/* Decorative Step Indicator */}
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-xl border-4 border-background z-20 font-black italic scale-90 group-hover:scale-110 transition-transform">
                       {idx + 1}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Redeem the Scroll Section */}
        <section className="py-32 bg-[#09090b] text-white relative overflow-hidden text-left">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
                <Smartphone className="h-[40rem] w-[40rem] text-primary" />
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    <div className="flex-1 space-y-10 text-center lg:text-left text-left">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="space-y-6"
                        >
                            <Badge className="bg-red-600 text-white font-black px-6 py-2 rounded-full uppercase tracking-[0.3em] text-[10px] shadow-2xl border-none">
                                REDEEM THE SCROLL
                            </Badge>
                            <h2 className="text-4xl sm:text-6xl lg:text-7xl font-black font-headline uppercase leading-[0.9] tracking-tighter text-balance text-left text-left">
                                Stop Mindless Scrolling. <br/>
                                <span className="text-primary underline decoration-white/10 underline-offset-8">Start Mobilizing.</span>
                            </h2>
                            <p className="text-zinc-400 text-lg sm:text-xl leading-relaxed font-medium italic border-l-4 border-primary/20 pl-8 text-left text-left">
                                Why waste hours on addictive social loops that leave your spirit empty? BornAgain transforms your digital habit into a high-fidelity spiritual exercise.
                            </p>
                        </motion.div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                            <div className="p-6 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-md flex items-start gap-4 text-left">
                                <TrendingUp className="h-6 w-6 text-primary shrink-0" />
                                <div className="text-left">
                                    <h4 className="font-black text-sm uppercase mb-1">Addictive Victory</h4>
                                    <p className="text-xs text-zinc-500 font-medium">Trade the news for a never-ending feed of manifest miracles and breakthroughs.</p>
                                </div>
                            </div>
                            <div className="p-6 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-md flex items-start gap-4 text-left">
                                <Zap className="h-6 w-6 text-primary shrink-0" />
                                <div className="text-left">
                                    <h4 className="font-black text-sm uppercase mb-1">Spiritual Fuel</h4>
                                    <p className="text-xs text-zinc-500 font-medium">Every scroll feeds your faith. Every swipe is a witness to the greatness of God.</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center lg:justify-start">
                            <Button asChild size="lg" className="h-16 px-12 rounded-[1.5rem] font-black uppercase tracking-[0.3em] shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90 text-center">
                                <Link href="/testimonies">ENTER THE GLORY FEED <ArrowRight className="ml-3 h-6 w-6" /></Link>
                            </Button>
                        </div>
                    </div>

                    <div className="flex-1 w-full relative">
                        <div className="relative z-10 rounded-[3rem] border-8 border-zinc-800 bg-zinc-900 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] overflow-hidden aspect-[9/19] max-w-[320px] mx-auto group">
                            <div className="absolute inset-0 bg-[#09090b] flex flex-col">
                                <div className="h-12 border-b border-white/5 flex items-center justify-center">
                                    <div className="h-4 w-16 rounded-full bg-zinc-800" />
                                </div>
                                <div className="flex-1 p-4 space-y-4 overflow-hidden">
                                    {[...Array(5)].map((_, i) => (
                                        <div key={i} className="space-y-3 p-4 rounded-2xl bg-white/5 border border-white/5 animate-pulse">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-full bg-zinc-800" />
                                                <div className="h-3 w-24 bg-zinc-800 rounded" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <div className="h-2 w-full bg-zinc-800 rounded" />
                                                <div className="h-2 w-2/3 bg-zinc-800 rounded" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-transparent pointer-events-none" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-black/60 backdrop-blur-sm">
                                <Sparkles className="h-12 w-12 text-primary animate-bounce" />
                            </div>
                        </div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/20 rounded-full blur-[100px] -z-10" />
                    </div>
                </div>
            </div>
        </section>

        {/* Empowered by God Section */}
        <section className="py-32 bg-background relative overflow-hidden text-left">
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] flex items-center justify-center overflow-hidden">
                <div className="grid grid-cols-4 gap-24 rotate-12">
                    {[...Array(16)].map((_, i) => (
                        <Compass key={i} className="h-48 w-48 text-primary" />
                    ))}
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start text-left">
                    <div className="lg:sticky lg:top-32 space-y-8 text-center lg:text-left text-left text-left">
                        <Badge className="bg-indigo-500/10 text-indigo-500 border-indigo-500/20 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px]">
                            EMPOWERED BY GOD
                        </Badge>
                        <h2 className="text-4xl sm:text-7xl font-black font-headline uppercase leading-[0.9] tracking-tighter text-balance text-left text-left">
                            The Strategy of <br/>
                            <span className="text-primary">Victory.</span>
                        </h2>
                        <p className="text-lg sm:text-2xl text-muted-foreground font-medium leading-relaxed italic border-l-4 border-primary/20 pl-8 text-left text-left">
                            We don't just mobilize; we empower the Body with strategic tools anchored in the Word of Truth.
                        </p>
                        <div className="pt-4 flex justify-center lg:justify-start">
                            <Button asChild size="lg" className="rounded-full h-14 px-12 font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-primary/30 text-center">
                                <Link href="/signup">GET THE TOOLKIT</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-8 text-left">
                        {empowermentPrinciples.map((item, idx) => (
                            <motion.div 
                                key={idx}
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                            >
                                <Card className="rounded-[2.5rem] border-none shadow-xl bg-card/50 backdrop-blur-xl group hover:bg-primary/[0.02] transition-colors border-l-8 border-l-primary/10 text-left">
                                    <CardContent className="p-8 sm:p-10 space-y-6 text-left">
                                        <div className="flex items-center justify-between text-left">
                                            <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center shadow-inner", item.color, "bg-muted/30")}>
                                                <item.icon className="h-7 w-7" />
                                            </div>
                                            <Badge variant="outline" className="font-black text-[9px] uppercase tracking-widest border-primary/20 text-primary">{item.verse}</Badge>
                                        </div>
                                        <div className="space-y-2 text-left">
                                            <h3 className="text-2xl font-black uppercase tracking-tight text-left">{item.title}</h3>
                                            <p className="text-muted-foreground leading-relaxed font-medium italic text-left">
                                                &ldquo;{item.description}&rdquo;
                                            </p>
                                        </div>
                                        <div className="h-1 w-12 bg-primary/20 rounded-full group-hover:w-full transition-all duration-700" />
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>

        {/* Kingdom Arena Section */}
        <section className="py-24 bg-zinc-950 text-white relative overflow-hidden text-left">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
                <Gamepad2 className="h-[40rem] w-[40rem] text-primary" />
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left text-left">
                <div className="flex flex-col items-center gap-12 text-left">
                    <div className="space-y-8 max-w-3xl mx-auto text-center text-left">
                        <div className="space-y-4 text-center">
                            <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-widest text-[10px] px-3 py-1 mx-auto block w-fit">Kingdom Arena</Badge>
                            <h2 className="text-4xl sm:text-6xl font-black font-headline uppercase leading-tight tracking-tighter text-center text-left">Sharpen Your spirit</h2>
                            <p className="text-zinc-400 text-lg leading-relaxed italic font-medium text-center text-balance text-center text-left">
                                Join the interactive Arena to challenge brethren and sharpen those you care about. Bible study becomes a collaborative act of power.
                            </p>
                        </div>
                        <Button asChild size="lg" className="h-12 px-10 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/30 bg-primary text-white hover:bg-primary/90 flex items-center justify-center text-center mx-auto text-center">
                            <Link href="/signup" className="text-center">ENTER THE ARENA <ChevronRight className="ml-2 h-4 w-4" /></Link>
                        </Button>
                    </div>
                    <div className="w-full max-w-2xl mx-auto text-left">
                         <BibleGameCard />
                    </div>
                </div>
            </div>
        </section>

        {/* Provision Hub Section */}
        <section className="py-32 bg-[#09090b] text-white relative overflow-hidden text-left">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center text-left">
                <Store className="h-[50rem] w-[50rem] text-primary text-left" />
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left text-left">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center text-left"
                >
                    <div className="space-y-10 text-center lg:text-left text-left text-left">
                        <div className="space-y-6 text-left text-left">
                            <Badge className="bg-primary/10 text-primary border-primary/20 font-black uppercase tracking-[0.3em] text-[10px] px-4 py-1.5 rounded-full shadow-inner text-left text-left">
                                PROVISION & SUPPORT
                            </Badge>
                            <h2 className="text-5xl sm:text-7xl font-black font-headline uppercase leading-[0.9] tracking-tighter text-left text-left text-left">
                                Practical Love. <br/>
                                <span className="text-primary underline decoration-white/5 underline-offset-8">Kingdom Care.</span>
                            </h2>
                            <p className="text-zinc-400 text-lg sm:text-xl leading-relaxed font-medium italic text-balance text-left text-left text-left text-left">
                                Faith without works is dead. We provide the logistics for believers to support brethren and converts through physical provision and spiritual tokens of love.
                            </p>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start text-left text-left text-left">
                            <Button asChild variant="outline" className="h-14 px-10 rounded-[1.25rem] font-black uppercase tracking-widest text-[10px] border-white/10 text-white hover:bg-white/5 shadow-xl bg-white/5 backdrop-blur-md">
                                <Link href="/marketplace">MEALS HUB</Link>
                            </Button>
                            <Button asChild variant="outline" className="h-14 px-10 rounded-[1.25rem] font-black uppercase tracking-widest text-[10px] border-white/10 text-white hover:bg-white/5 shadow-xl bg-white/5 backdrop-blur-md">
                                <Link href="/marketplace/gifts">KINDNESS CENTER</Link>
                            </Button>
                        </div>

                        <div className="flex items-center justify-center lg:justify-start gap-6 pt-4 opacity-40 text-left text-left text-left">
                             <div className="flex items-center gap-2 text-left text-left">
                                <ShieldCheck className="h-4 w-4 text-left text-left" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-left text-left">Verified Vendors</span>
                             </div>
                             <div className="flex items-center gap-2 text-left text-left">
                                <Globe className="h-4 w-4 text-left text-left" />
                                <span className="text-[9px] font-black uppercase tracking-widest text-left text-left">Global Logistics</span>
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative text-left text-left text-left">
                        <div className="absolute -inset-10 bg-primary/20 rounded-full blur-[100px] pointer-events-none opacity-50 text-left" />
                        
                        <Card className="rounded-[2.5rem] bg-zinc-900/50 border-white/5 shadow-2xl backdrop-blur-xl hover:bg-zinc-800/80 transition-all border-t-8 border-t-blue-500 group/card relative z-10 h-full text-left">
                            <CardHeader className="p-10 text-left text-left text-left">
                                <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-6 border border-blue-500/20 shadow-inner group-hover/card:scale-110 transition-transform">
                                    <Utensils className="h-7 w-7 text-blue-500 text-left" />
                                </div>
                                <CardTitle className="text-2xl font-black uppercase tracking-tight text-white mb-2 text-left">Provision Hub</CardTitle>
                                <CardDescription className="text-zinc-500 text-sm font-medium leading-relaxed italic text-left">
                                    Coordinate meals for brethren and converts through verified Kingdom providers.
                                </CardDescription>
                            </CardHeader>
                            <CardFooter className="px-10 pb-10 text-left text-left">
                                <div className="flex items-center gap-2 text-blue-500 text-[10px] font-black uppercase tracking-widest animate-pulse text-left">
                                    <div className="h-1.5 w-1.5 rounded-full bg-blue-500 text-left" />
                                    Active Providers Online
                                </div>
                            </CardFooter>
                        </Card>

                        <Card className="rounded-[2.5rem] bg-zinc-900/50 border-white/5 shadow-2xl backdrop-blur-xl hover:bg-zinc-800/80 transition-all border-t-8 border-t-purple-500 group/card relative z-10 h-full sm:mt-12 text-left">
                            <CardHeader className="p-10 text-left text-left">
                                <div className="h-14 w-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-6 border border-purple-500/20 shadow-inner group-hover/card:scale-110 transition-transform">
                                    <Gift className="h-7 w-7 text-purple-500 text-left" />
                                </div>
                                <CardTitle className="text-2xl font-black uppercase tracking-tight text-white mb-2 text-left text-left">Kindness Center</CardTitle>
                                <CardDescription className="text-zinc-500 text-sm font-medium leading-relaxed italic text-left text-left">
                                    Send Bibles, care packages, and tokens of love to nurture those in the new creation journey.
                                </CardDescription>
                            </CardHeader>
                            <CardFooter className="px-10 pb-10 text-left text-left">
                                <div className="flex items-center gap-2 text-purple-500 text-[10px] font-black uppercase tracking-widest animate-pulse text-left text-left">
                                    <div className="h-1.5 w-1.5 rounded-full bg-purple-500 text-left" />
                                    Direct Mission Support
                                </div>
                            </CardFooter>
                        </Card>
                    </div>
                </motion.div>
            </div>
        </section>

        {/* Workforce Stats Section */}
        <section className="py-24 relative overflow-hidden bg-muted/30 text-left">
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-left text-left">
                <div className="flex flex-col items-center gap-12 text-left text-left">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="space-y-6 max-w-4xl text-center text-left text-left"
                    >
                        <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px] mx-auto text-left">
                            GLOBAL MOBILIZATION INDEX
                        </Badge>
                        <h3 className="text-4xl sm:text-6xl font-black font-headline uppercase leading-[0.9] tracking-tighter text-balance text-center text-left text-left">
                            The Spirit of <br/>
                            <span className="text-primary">Coordinated Effort.</span>
                        </h3>
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full text-left text-left">
                        {stats.map((stat, i) => (
                            <motion.div 
                                key={i}
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                                className={cn(
                                    "p-10 rounded-[3rem] bg-card border-2 border-dashed border-primary/10 shadow-xl flex flex-col items-center justify-center group hover:border-primary/40 transition-all h-[240px] relative overflow-hidden text-left"
                                )}
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-[0.05] group-hover:scale-110 transition-transform text-left">
                                    <stat.icon className="h-16 w-16 text-primary text-left" />
                                </div>
                                <div className="space-y-4 text-center text-left relative z-10 text-left">
                                    <div className="flex items-center justify-center gap-3 text-left">
                                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)] text-left" />
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.4em] text-left"> {stat.label}</p>
                                    </div>
                                    <p className="text-4xl sm:text-5xl font-black uppercase tracking-tighter text-foreground text-left text-left text-left"> {stat.value}</p>
                                    <Badge variant="outline" className="border-primary/20 text-primary text-[9px] px-4 py-1 uppercase font-black tracking-widest text-left text-left text-left"> {stat.desc}</Badge>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>

        <section className="py-24 bg-background text-left">
          <div className="max-w-7xl mx-auto px-6 text-left">
            <div className="text-center mb-20 space-y-4 text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4 mx-auto text-left shadow-inner text-left text-left"
              >
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary text-left text-left">Digital Workforce Toolkit</span>
              </motion.div>
              <h3 className="text-4xl sm:text-6xl font-black font-headline tracking-tight uppercase text-balance text-center text-left text-left">Tactical Resources</h3>
              <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto text-pretty font-medium italic text-center text-left text-left">
                Equipping the redeemed to organize the harvest and share God's goodness professionally.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
                {features.map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <Card className="rounded-[2.5rem] border shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full overflow-hidden bg-card group border-b-8 border-b-primary/5 text-left text-left">
                                <CardHeader className="p-8 pb-4 flex flex-col items-center text-center text-left">
                                    <div className={cn("h-16 w-16 rounded-[1.5rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500 text-left", feature.bgColor)}>
                                        <feature.icon className={cn("h-8 w-8 text-left", feature.color)} />
                                    </div>
                                    <h4 className="text-xl font-black uppercase tracking-tight leading-tight mt-6 group-hover:text-primary transition-colors text-center text-left">{feature.title}</h4>
                                </CardHeader>
                                <CardContent className="p-8 pb-8 flex-grow text-center text-left">
                                    <p className="text-muted-foreground text-sm leading-relaxed font-medium text-left">
                                        {feature.description}
                                    </p>
                                </CardContent>
                                <CardFooter className="px-8 pb-8 pt-0 mt-auto justify-center text-center text-left">
                                    <Button variant="ghost" size="icon" asChild className="h-12 w-12 rounded-full text-primary hover:bg-primary/5 transition-all group/btn flex items-center justify-center text-center text-left">
                                        <Link href={feature.link} className="text-left text-left">
                                            <ArrowRight className="h-6 w-6 transition-transform group-hover/btn:translate-x-1 text-left text-left" />
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        </motion.div>
                ))}
            </div>
          </div>
        </section>

        <section className="py-32 bg-primary text-primary-foreground relative overflow-hidden text-left">
          <div className="absolute inset-0 opacity-10 pointer-events-none text-left">
            <div className="absolute inset-0 grid grid-cols-6 gap-8 rotate-12 -translate-y-1/4 text-left">
              {[...Array(24)].map((_, i) => (
                <Globe key={i} className="h-24 w-24 text-left" />
              ))}
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-6 text-center relative z-10 text-left">
            <div className="max-w-3xl mx-auto space-y-12 text-center text-left text-left">
              <h2 className="text-5xl sm:text-8xl font-black font-headline leading-[0.9] uppercase tracking-tighter text-balance text-center text-left text-left">
                Start your <br/><span className="text-white underline decoration-white/20 underline-offset-8">New Life</span> today.
              </h2>
              <p className="text-lg sm:text-2xl text-primary-foreground/90 font-medium leading-relaxed italic text-pretty text-center text-left text-left">
                Join the global movement dedicated to those who are BornAgain. Secure your spiritual identity and start recording the greatness of God.
              </p>
              <div className="flex justify-center pt-4 items-center text-left">
                <Button asChild size="lg" className="h-16 px-16 text-xs font-black bg-white text-primary hover:bg-zinc-100 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] uppercase tracking-[0.3em] w-full sm:w-auto mx-auto flex items-center justify-center text-center text-left">
                  <Link href="/signup" className="text-center text-left">MOBILIZE NOW <ArrowRight className="ml-4 h-6 w-6 text-left" /></Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-muted/50 border-t py-24 text-left text-left">
        <div className="max-w-7xl mx-auto px-8 text-left text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-16 mb-16 text-left">
            <div className="col-span-1 sm:col-span-2 space-y-8 text-left">
              <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity text-left text-left">
                {logo && (
                  <Avatar className="h-16 w-16 border-2 border-primary/20 text-left shadow-xl text-left">
                    <AvatarImage src={logo.imageUrl} alt="BornAgain" className="object-cover text-left" />
                    <AvatarFallback className="text-left font-black font-serif text-left">B</AvatarFallback>
                  </Avatar>
                )}
              </Link>
              <p className="text-muted-foreground text-sm sm:text-base font-medium leading-relaxed italic text-pretty max-w-sm text-left">
                BornAgain Global is the heart center for the redeemed to care for family, friends, and the global harvest while sharing the greatness of Jesus Christ.
              </p>
            </div>

            <div className="space-y-6 text-left text-left">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary text-left">Platform</h4>
              <ul className="space-y-4 text-left">
                <li><Link href="/testimonies" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Miracle Feed</Link></li>
                <li><Link href="/campaigns" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Mission Hub</Link></li>
                <li><Link href="/growth" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Love Growth</Link></li>
                <li><Link href="/fellowships" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Community Hubs</Link></li>
              </ul>
            </div>

            <div className="space-y-6 text-left">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary text-left">Ministry</h4>
              <ul className="space-y-4 text-left">
                <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Our Vision</Link></li>
                <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Partner with us</Link></li>
                <li><Link href="/guide" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Care Guide</Link></li>
                <li><Link href="/resources" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Growth Assets</Link></li>
                <li><Link href="/terms-of-service" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Terms</Link></li>
                <li><Link href="/privacy-policy" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left">Privacy</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="h-px w-full bg-muted opacity-50 mb-10 text-left" />
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 text-left">
            <p className="text-center md:text-left uppercase text-left">© {new Date().getFullYear()} BORN AGAIN GLOBAL. Built for the Harvest.</p>
            <div className="flex gap-8 text-left">
              <Link href="/terms-of-service" className="hover:text-primary transition-colors text-left">Terms</Link>
              <Link href="/privacy-policy" className="hover:text-primary transition-colors text-left">Privacy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
