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
  BookMarked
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
    color: "text-blue-500"
  },
  {
    title: "Shared Testimony",
    description: "Publishing God's goodness to build the faith of the global community.",
    icon: Newspaper,
    color: "text-orange-500"
  },
  {
    title: "Strategic Care",
    description: "Following up and nurturing converts with intentional Kingdom love.",
    icon: Heart,
    color: "text-rose-500"
  },
  {
    title: "Eternal Impact",
    description: "Multiplying the harvest by mobilizing others into the Great Commission.",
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
              <div className="relative group">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-lg animate-pulse group-hover:bg-primary/30 transition-colors" />
                <Avatar className="h-10 w-10 sm:h-11 sm:w-11 border-2 border-primary/20 shadow-sm transition-transform hover:scale-105 active:scale-95 text-left relative z-10">
                  <AvatarImage src={logo.imageUrl} alt="BornAgain Global Logo" className="object-cover text-left" />
                  <AvatarFallback className="text-left font-black">B</AvatarFallback>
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

      <main className="flex-grow pt-16">
        {/* Full Screen Hero Coverage */}
        <section className="relative min-h-screen min-h-dvh flex items-center justify-center overflow-hidden bg-zinc-950">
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
          
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-30 animate-bounce">
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white">Scroll to Explore</span>
            <ChevronDown className="h-4 w-4 text-white" />
          </div>
        </section>

        {/* Transformation Path Section */}
        <section className="py-24 bg-background border-b text-left">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16 space-y-4">
              <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-widest text-[10px] px-3 py-1">Mission Logic</Badge>
              <h2 className="text-4xl sm:text-6xl font-black font-headline uppercase tracking-tighter">The Path to <span className="text-primary">Impact</span></h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {transformationSteps.map((step, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="relative p-8 rounded-[2.5rem] bg-muted/20 border-2 border-dashed border-primary/10 group hover:border-primary/40 transition-all text-center"
                >
                  <div className={cn("h-16 w-16 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-xl bg-background border", step.color)}>
                    <step.icon className="h-8 w-8" />
                  </div>
                  <h4 className="font-black uppercase tracking-tight text-xl mb-3">{step.title}</h4>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed italic">{step.description}</p>
                  <div className="absolute -top-4 -right-4 h-10 w-10 rounded-full bg-background border-2 border-primary/10 flex items-center justify-center text-[10px] font-black text-primary">
                    0{idx + 1}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* What is BornAgain Section */}
        <section className="py-32 bg-background text-left relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_100%,rgba(249,116,22,0.05),transparent_40%)]" />
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <div className="space-y-8 text-center lg:text-left">
                <Badge variant="outline" className="text-primary border-primary/20 font-black uppercase tracking-widest text-[10px] px-3 py-1 mx-auto lg:mx-0 flex items-center justify-center w-fit">Identity & Origin</Badge>
                <h2 className="text-4xl sm:text-6xl font-black font-headline uppercase leading-tight tracking-tighter text-balance">The <span className="text-primary">New Creation</span> Identity</h2>
                <div className="space-y-6 text-muted-foreground leading-relaxed font-medium text-center lg:text-left text-lg text-pretty">
                  <p>
                    Being "BornAgain" is the starting point of an eternal transformation. It is the moment your spirit is awakened to the reality of God through faith in Christ.
                  </p>
                  <p>
                    BornAgain Global exists to provide the framework for this new life. We help you track your spiritual disciplines, coordinate soul-winning missions, and share the raw evidence of God's power in your land.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-8 pt-4">
                  <div className="space-y-2 text-left">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                    <h4 className="font-black text-foreground uppercase tracking-tight text-sm">Spiritual Vitality</h4>
                    <p className="text-xs">Maintaining the fire through consistent daily disciplines.</p>
                  </div>
                  <div className="space-y-2 text-left">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <h4 className="font-black text-foreground uppercase tracking-tight text-sm">Global Unity</h4>
                    <p className="text-xs">Connecting with the redeemed workforce in 190+ nations.</p>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="absolute -inset-4 bg-primary/20 rounded-[3rem] blur-3xl opacity-20 animate-pulse" />
                <Card className="rounded-[3rem] border-none shadow-2xl overflow-hidden glass-card relative z-10 border-t-8 border-t-primary/40">
                  <CardContent className="p-8 sm:p-12 space-y-8">
                    <div className="h-20 w-20 rounded-[1.5rem] bg-primary/10 flex items-center justify-center mb-4 mx-auto lg:mx-0">
                      <Quote className="h-10 w-10 text-primary opacity-40" />
                    </div>
                    <h3 className="text-3xl font-black uppercase tracking-tight text-center lg:text-left">The Mandate</h3>
                    <blockquote className="border-l-4 border-primary/40 pl-8 py-2 italic text-xl sm:text-2xl text-foreground leading-relaxed text-left text-balance">
                      "Therefore, if anyone is in Christ, he is a new creation. The old has passed away; behold, the new has come."
                    </blockquote>
                    <p className="text-xs font-black uppercase tracking-widest text-primary text-right">— 2 Corinthians 5:17</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Kingdom Economics Section */}
        <section className="py-24 bg-[#09090b] text-white relative overflow-hidden text-left">
           <div className="absolute inset-0 opacity-[0.02] pointer-events-none flex items-center justify-center">
                <Utensils className="h-[50rem] w-[50rem] text-primary" />
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-8 text-center lg:text-left">
                        <Badge className="bg-primary/20 text-primary border-primary/20 font-black uppercase tracking-widest text-[10px] px-3 py-1">Provision & Support</Badge>
                        <h2 className="text-4xl sm:text-6xl font-black font-headline uppercase leading-tight tracking-tighter">Practical Love. <br/><span className="text-primary">Kingdom Care.</span></h2>
                        <p className="text-zinc-400 text-lg leading-relaxed italic font-medium text-pretty">
                            Faith without works is dead. We provide the logistics for believers to support one another through physical provision and spiritual tokens of love.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                            <Button asChild variant="outline" className="h-12 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] border-white/10 text-white hover:bg-white/5">
                                <Link href="/marketplace">MEALS HUB</Link>
                            </Button>
                            <Button asChild variant="outline" className="h-12 px-8 rounded-xl font-black uppercase tracking-widest text-[10px] border-white/10 text-white hover:bg-white/5">
                                <Link href="/marketplace/gifts">KINDNESS CENTER</Link>
                            </Button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <Card className="rounded-[2.5rem] bg-white/5 border-white/10 shadow-2xl backdrop-blur-md hover:bg-white/10 transition-all border-t-4 border-t-blue-500">
                            <CardHeader className="p-8">
                                <Utensils className="h-8 w-8 text-blue-500 mb-4" />
                                <CardTitle className="text-xl font-black uppercase">Provision Hub</CardTitle>
                                <CardDescription className="text-zinc-400 text-xs mt-2">Coordinate meals for brethren and converts through verified vendors.</CardDescription>
                            </CardHeader>
                        </Card>
                        <Card className="rounded-[2.5rem] bg-white/5 border-white/10 shadow-2xl backdrop-blur-md hover:bg-white/10 transition-all border-t-4 border-t-purple-500">
                            <CardHeader className="p-8">
                                <Gift className="h-8 w-8 text-purple-500 mb-4" />
                                <CardTitle className="text-xl font-black uppercase">Kindness Center</CardTitle>
                                <CardDescription className="text-zinc-400 text-xs mt-2">Send Bibles, care packages, and spiritual tokens to nurture the harvest.</CardDescription>
                            </CardHeader>
                        </Card>
                    </div>
                </div>
            </div>
        </section>

        {/* Interactive Stats Section */}
        <section className="py-24 relative overflow-hidden bg-muted/30 text-left">
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="flex flex-col items-center gap-12 text-left">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="space-y-6 max-w-4xl text-center text-left"
                    >
                        <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em] text-[10px] mx-auto">
                            GLOBAL MOBILIZATION INDEX
                        </Badge>
                        <h3 className="text-4xl sm:text-6xl font-black font-headline uppercase leading-[0.9] tracking-tighter text-balance text-center">
                            The Spirit of <br/>
                            <span className="text-primary">Coordinated Effort.</span>
                        </h3>
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full text-left">
                        {stats.map((stat, i) => (
                            <motion.div 
                                key={i}
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                                className={cn(
                                    "p-10 rounded-[3rem] bg-card border-2 border-dashed border-primary/10 shadow-xl flex flex-col items-center justify-center group hover:border-primary/40 transition-all h-[240px] relative overflow-hidden"
                                )}
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-[0.05] group-hover:scale-110 transition-transform">
                                    <stat.icon className="h-16 w-16 text-primary" />
                                </div>
                                <div className="space-y-4 text-center text-left relative z-10">
                                    <div className="flex items-center justify-center gap-3 text-left">
                                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.4em] text-left"> {stat.label}</p>
                                    </div>
                                    <p className="text-4xl sm:text-5xl font-black uppercase tracking-tighter text-foreground text-left"> {stat.value}</p>
                                    <Badge variant="outline" className="border-primary/20 text-primary text-[9px] px-4 py-1 uppercase font-black tracking-widest text-left"> {stat.desc}</Badge>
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
                className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4 mx-auto text-left shadow-inner"
              >
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary text-left">Digital Workforce Toolkit</span>
              </motion.div>
              <h3 className="text-4xl sm:text-6xl font-black font-headline tracking-tight uppercase text-balance text-center text-left">Tactical Resources</h3>
              <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto text-pretty font-medium italic text-center text-left">
                Equipping the redeemed to organize the harvest and share God's goodness professionally.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
                {features.map((feature, i) => {
                    return (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <Card className="rounded-[2.5rem] border shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col h-full overflow-hidden bg-card group border-b-8 border-b-primary/5 text-left">
                                <CardHeader className="p-8 pb-4 flex flex-col items-center text-center text-left">
                                    <div className={cn("h-16 w-16 rounded-[1.5rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500 text-left", feature.bgColor)}>
                                        <feature.icon className={cn("h-8 w-8", feature.color)} />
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
                                        <Link href={feature.link} className="text-left">
                                            <ArrowRight className="h-6 w-6 transition-transform group-hover/btn:translate-x-1 text-left" />
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        </motion.div>
                    );
                })}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-32 bg-primary text-primary-foreground relative overflow-hidden text-left">
          <div className="absolute inset-0 opacity-10 pointer-events-none text-left text-left">
            <div className="absolute inset-0 grid grid-cols-6 gap-8 rotate-12 -translate-y-1/4 text-left text-left text-left">
              {[...Array(24)].map((_, i) => (
                <Globe key={i} className="h-24 w-24 text-left text-left" />
              ))}
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-6 text-center relative z-10 text-left text-left text-left">
            <div className="max-w-3xl mx-auto space-y-12 text-center text-left text-left">
              <h2 className="text-5xl sm:text-8xl font-black font-headline leading-[0.9] uppercase tracking-tighter text-balance text-center text-left text-left">
                Start your <br/><span className="text-white underline decoration-white/20 underline-offset-8">New Life</span> today.
              </h2>
              <p className="text-lg sm:text-2xl text-primary-foreground/90 font-medium leading-relaxed italic text-pretty text-center text-left text-left text-left">
                Join the global movement dedicated to those who are BornAgain. Secure your spiritual identity and start recording the greatness of God.
              </p>
              <div className="flex justify-center pt-4 items-center text-left text-left">
                <Button asChild size="lg" className="h-16 px-16 text-xs font-black bg-white text-primary hover:bg-zinc-100 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] uppercase tracking-[0.3em] w-full sm:w-auto mx-auto flex items-center justify-center text-center text-left text-left">
                  <Link href="/signup" className="text-center text-left text-left">MOBILIZE NOW <ArrowRight className="ml-4 h-6 w-6 text-left text-left" /></Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-muted/50 border-t py-24 text-left">
        <div className="max-w-7xl mx-auto px-8 text-left text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-16 mb-16 text-left text-left">
            <div className="col-span-1 sm:col-span-2 space-y-8 text-left text-left">
              <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity text-left text-left">
                {logo && (
                  <Avatar className="h-16 w-16 border-2 border-primary/20 text-left text-left text-left shadow-xl">
                    <AvatarImage src={logo.imageUrl} alt={logo.description} className="object-cover text-left text-left" />
                    <AvatarFallback className="text-left text-left font-black">B</AvatarFallback>
                  </Avatar>
                )}
              </Link>
              <p className="text-muted-foreground text-sm sm:text-base font-medium leading-relaxed italic text-pretty max-w-sm text-left text-left text-left">
                BornAgain Global is the heart center for the redeemed to care for family, friends, and the global harvest while sharing the greatness of Jesus Christ.
              </p>
            </div>

            <div className="space-y-6 text-left text-left text-left">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary text-left text-left">Platform</h4>
              <ul className="space-y-4 text-left text-left">
                <li><Link href="/testimonies" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Miracle Feed</Link></li>
                <li><Link href="/campaigns" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Mission Hub</Link></li>
                <li><Link href="/growth" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Love Growth</Link></li>
                <li><Link href="/fellowships" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Community Hubs</Link></li>
              </ul>
            </div>

            <div className="space-y-6 text-left text-left text-left">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary text-left text-left">Ministry</h4>
              <ul className="space-y-4 text-left text-left">
                <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Our Vision</Link></li>
                <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Partner with us</Link></li>
                <li><Link href="/guide" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Care Guide</Link></li>
                <li><Link href="/resources" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Growth Assets</Link></li>
                <li><Link href="/terms-of-service" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Terms</Link></li>
                <li><Link href="/privacy-policy" className="text-sm text-muted-foreground hover:text-primary transition-colors font-semibold text-left text-left">Privacy</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="h-px w-full bg-muted opacity-50 mb-10 text-left text-left" />
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 text-left text-left">
            <p className="text-center md:text-left uppercase text-left">© {new Date().getFullYear()} BORN AGAIN GLOBAL. Built for the Harvest.</p>
            <div className="flex gap-8 text-left">
              <Link href="/terms-of-service" className="hover:text-primary transition-colors text-left text-left">Terms</Link>
              <Link href="/privacy-policy" className="hover:text-primary transition-colors text-left text-left">Privacy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
