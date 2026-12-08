'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useDoc, useUser, useAuth, useCollection, useUserProfile, useFirestore } from '@/firebase';
import type { Fellowship, UserProfile, FellowshipMember, Soul, DailyDevotional, TestimonyComment } from '@/lib/types';
import { 
    doc, 
    collection, 
    query, 
    orderBy, 
    where, 
    writeBatch, 
    serverTimestamp, 
    updateDoc, 
    arrayRemove, 
    increment, 
    deleteField, 
    setDoc, 
    limit, 
    arrayUnion, 
    getDocs, 
    getDoc 
} from 'firebase/firestore';
import { 
    Loader2, 
    ArrowLeft, 
    Users, 
    Calendar, 
    PlayCircle, 
    History, 
    PlusCircle, 
    MessagesSquare, 
    Sparkles, 
    UserMinus, 
    Trash2, 
    BookOpen, 
    Quote, 
    Edit, 
    CalendarClock, 
    ChevronLeft, 
    ChevronRight, 
    CalendarDays, 
    HandHeart, 
    ChevronDown, 
    Share2, 
    UserPlus, 
    PartyPopper, 
    MessageSquare, 
    X,
    Target,
    LogOut,
    Heart,
    MapPin,
    Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { format, parseISO, isSameDay, subDays, addDays } from 'date-fns';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import NextLink from 'next/link';
import { useIsMobile } from '@/hooks/use-mobile';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { cn, safeToDate } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import dynamic from 'next/dynamic';

const actionItems = [
  { id: 'prayed_together', label: 'Pray with' },
  { id: 'studied_bible', label: 'Study the Word with' },
  { id: 'shared_meal', label: 'Share a meal with' },
  { id: 'visited_home', label: 'Visit' },
  { id: 'introduced_friend', label: 'Check' },
  { id: 'gave_gift', label: 'Give a gift to' },
  { id: 'matchmaking', label: 'Kingdom Alliance' },
  { id: 'phone_call', label: 'Call' },
  { id: 'text_message', label: 'Message' },
  { id: 'helped_with_need', label: 'Help with a need' },
  { id: 'invited_to_event', label: 'Invite to an event' },
];

const devotionalSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters.").max(100),
  scripture: z.string().min(3, "Scripture is required.").max(100),
  text: z.string().min(20, "Devotional text is too short.").max(5000),
  prayer: z.string().max(1000).optional(),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please enter a valid date."),
});

const LogSoulFormLazy = dynamic(() => import('@/components/souls/log-soul-form').then(m => m.LogSoulForm), { ssr: false });
const ViewHistoryDialogLazy = dynamic(() => import('@/components/souls/view-history-dialog').then(m => m.ViewHistoryDialog), { ssr: false });
const LogFollowUpDialogLazy = dynamic(() => import('@/components/souls/log-follow-up-dialog').then(m => m.LogFollowUpDialog), { ssr: false });
const CommentSectionLazy = dynamic(() => import('@/components/testimonies/comment-section').then(m => m.CommentSection), { ssr: false });

function LiveMemberAvatar({ userId, fallbackInitials, className }: { userId: string, fallbackInitials: string, className?: string }) {
    const firestore = useFirestore();
    const userRef = useMemo(() => userId ? doc(firestore, 'users', userId) : null, [firestore, userId]);
    const { data: profile } = useDoc<UserProfile>(userRef);
    const photoURL = profile?.photoURL;
    
    return (
        <Avatar className={className}>
            <AvatarImage src={photoURL} className="object-cover" />
            <AvatarFallback className="font-black bg-primary/10 text-primary">{fallbackInitials || 'U'}</AvatarFallback>
        </Avatar>
    );
}

export default function FellowshipPageClient({ fellowshipId }: { fellowshipId: string }) {
    const router = useRouter();
    const firestore = useFirestore();
    const { user } = useUser();
    const { userProfile, loading: profileLoading } = useUserProfile();
    const isMobile = useIsMobile();
    const { toast } = useToast();
    const [mounted, setMounted] = useState(false);

    const [historySoulId, setHistorySoulId] = useState<string | null>(null);
    const [followUpSoulId, setFollowUpSoulId] = useState<string | null>(null);
    const [isLogSoulOpen, setIsLogSoulOpen] = useState(false);
    
    const [viewDate, setViewDate] = useState(new Date());
    const [isDevotionalDialogOpen, setIsDevotionalDialogOpen] = useState(false);
    const [isSavingDevotional, setIsSavingDevotional] = useState(false);
    const [isScheduleViewOpen, setIsScheduleViewOpen] = useState(false);
    const [isProcessingReaction, setIsProcessingReaction] = useState<string | null>(null);
    const [isChatLoading, setIsChatLoading] = useState(false);
    
    const [memberToRemove, setMemberToRemove] = useState<FellowshipMember | null>(null);
    const [soulToUnassign, setSoulToUnassign] = useState<Soul | null>(null);
    const [isProcessingRemoval, setIsProcessingRemoval] = useState(false);

    const commentsAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => { setMounted(true); }, []);

    const fellowshipDocRef = useMemo(() => (firestore && fellowshipId) ? doc(firestore, 'fellowships', fellowshipId) : null, [firestore, fellowshipId]);
    const { data: fellowship, loading: fellowshipLoading, error: fellowshipError } = useDoc<Fellowship>(fellowshipDocRef);

    const isMember = useMemo(() => (user && (fellowship?.memberIds || []).includes(user.uid)) || false, [user, fellowship?.memberIds]);
    const isOrganizer = useMemo(() => (user && fellowship?.organizerId === user.uid) || false, [user, fellowship?.organizerId]);

    const viewDateStr = format(viewDate, 'yyyy-MM-dd');
    
    const activeDevotionalRef = useMemo(() => (firestore && fellowshipId) ? doc(firestore, 'fellowships', fellowshipId, 'devotionals', viewDateStr) : null, [firestore, fellowshipId, viewDateStr]);
    const { data: activeDevotional, loading: devoLoading } = useDoc<DailyDevotional>(activeDevotionalRef);

    const membersQuery = useMemo(() => (firestore && fellowshipId && (isMember || isOrganizer)) ? query(collection(firestore, 'fellowships', fellowshipId, 'members'), orderBy('joinedAt', 'desc')) : null, [firestore, fellowshipId, isMember, isOrganizer]);
    const { data: members } = useCollection<FellowshipMember>(membersQuery);

    const soulsQuery = useMemo(() => {
        if (!firestore || !fellowshipId || !(isMember || isOrganizer) || !fellowship) return null;
        const field = fellowship.groupType === 'Association' ? 'associationId' : 'fellowshipId';
        return query(collection(firestore, 'souls'), where(field, '==', fellowshipId));
    }, [firestore, fellowshipId, isMember, isOrganizer, fellowship]);
    const { data: assignedSouls, loading: soulsLoading } = useCollection<Soul>(soulsQuery);

    const { data: scheduledDevotionals, loading: loadingSchedule } = useCollection<DailyDevotional>(
      useMemo(() => {
        if (!firestore || !fellowshipId) return null;
        return query(collection(firestore, 'fellowships', fellowshipId, 'devotionals'), orderBy('scheduledDate', 'asc'), limit(60));
      }, [firestore, fellowshipId])
    );

    const activeSoul = useMemo(() => {
        const id = historySoulId || followUpSoulId;
        return (assignedSouls || []).find(s => s.id === id) || null;
    }, [historySoulId, followUpSoulId, assignedSouls]);

    const form = useForm<z.infer<typeof devotionalSchema>>({
        resolver: zodResolver(devotionalSchema),
        defaultValues: { title: '', scripture: '', text: '', prayer: '', scheduledDate: viewDateStr },
    });

    const handleSaveDevotional = async (values: z.infer<typeof devotionalSchema>) => {
        if (!user || !firestore || !fellowship || !userProfile) return;
        setIsSavingDevotional(true);
        const ref = doc(firestore, 'fellowships', fellowshipId, 'devotionals', values.scheduledDate);
        const data: any = { ...values, authorId: user.uid, authorName: `${userProfile.firstName} ${userProfile.lastName}`, updatedAt: serverTimestamp() };
        if (!activeDevotional) { data.createdAt = serverTimestamp(); data.supporters = []; data.inspiredBy = []; data.connectedBy = []; }
        setDoc(ref, data, { merge: true }).then(() => { toast({ title: 'Published' }); setIsDevotionalDialogOpen(false); }).catch(e => errorEmitter.emit('permission-error', new FirestorePermissionError({ path: ref.path, operation: 'write', requestResourceData: data }, user))).finally(() => setIsSavingDevotional(false));
    };

    const handleOpenGroupChat = async () => {
        if (!user || !firestore || !userProfile || !fellowship) return;
        if (fellowship.hasGroupChat) {
            router.push(`/chats/${fellowshipId}`);
        } else if (isOrganizer) {
            setIsChatLoading(true);
            const batch = writeBatch(firestore);
            const chatRef = doc(firestore, 'chats', fellowshipId);
            const info: any = {};
            (members || []).forEach(m => info[m.userId] = { firstName: m.firstName, lastName: m.lastName, photoURL: m.photoURL || '' });
            batch.set(chatRef, { participantIds: fellowship.memberIds, participantInfo: info, fellowshipId, campaignTitle: fellowship.name, lastUpdatedAt: serverTimestamp(), isGroupChat: true, hasMessages: false }, { merge: true });
            batch.update(doc(firestore, 'fellowships', fellowshipId), { hasGroupChat: true });
            batch.commit().then(() => router.push(`/chats/${fellowshipId}`)).finally(() => setIsChatLoading(false));
        }
    };

    const handleDeleteMember = async () => {
        if (!user || !firestore || !memberToRemove) return;
        setIsProcessingRemoval(true);
        const batch = writeBatch(firestore);
        batch.delete(doc(firestore, 'fellowships', fellowshipId, 'members', memberToRemove.userId));
        batch.update(doc(firestore, 'fellowships', fellowshipId), { memberIds: arrayRemove(memberToRemove.userId), memberCount: increment(-1) });
        batch.delete(doc(firestore, 'users', memberToRemove.userId, 'joinedFellowships', fellowshipId));
        batch.commit().then(() => { setMemberToRemove(null); toast({ title: "Removed" }); }).finally(() => setIsProcessingRemoval(false));
    };

    const handleRemoveSoul = async () => {
        if (!user || !firestore || !soulToUnassign) return;
        setIsProcessingRemoval(true);
        const batch = writeBatch(firestore);
        const field = fellowship?.groupType === 'Association' ? 'associationId' : 'fellowshipId';
        const nameField = fellowship?.groupType === 'Association' ? 'associationName' : 'fellowshipName';
        const up = { [field]: deleteField(), [nameField]: deleteField(), updatedAt: serverTimestamp() };
        batch.update(doc(firestore, 'souls', soulToUnassign.id), up);
        batch.update(doc(firestore, 'users', soulToUnassign.userId, 'souls', soulToUnassign.id), up);
        batch.commit().then(() => { setSoulToUnassign(null); toast({ title: "Unassigned" }); }).finally(() => setIsProcessingRemoval(false));
    };

    const handleReaction = (type: 'amen' | 'inspired' | 'celebrate', e: React.MouseEvent) => {
        e.stopPropagation();
        if (!user || !firestore || !activeDevotional) return;
        const supporters = activeDevotional.supporters || [];
        const inspiredBy = activeDevotional.inspiredBy || [];
        const connectedBy = activeDevotional.connectedBy || [];
        const hasReacted = (type === 'amen' && supporters.includes(user.uid)) || (type === 'inspired' && inspiredBy.includes(user.uid)) || (type === 'celebrate' && connectedBy.includes(user.uid));
        setIsProcessingReaction(type);
        const ref = doc(firestore, 'fellowships', fellowshipId, 'devotionals', viewDateStr);
        const field = type === 'amen' ? 'supporters' : type === 'inspired' ? 'inspiredBy' : 'connectedBy';
        updateDoc(ref, { [field]: hasReacted ? arrayRemove(user.uid) : arrayUnion(user.uid) }).finally(() => setIsProcessingReaction(null));
    }

    if (fellowshipLoading || profileLoading || soulsLoading || devoLoading) return <div className="flex justify-center py-20 text-left text-left text-left text-left"><Loader2 className="animate-spin text-primary text-left text-left text-left text-left" /></div>;
    if (fellowshipError || !fellowship || fellowship.status === 'deleted') return <div className="text-center p-12 text-left text-left text-left text-left"><h2>Not Found</h2></div>;

    const ScheduleList = (
        <div className="space-y-4 text-left text-left text-left text-left">
            {loadingSchedule ? (
                <div className="py-12 flex justify-center text-left text-left text-left text-left text-left text-left"><Loader2 className="h-8 w-8 animate-spin text-primary opacity-20 text-left text-left text-left text-left text-left text-left" /></div>
            ) : (scheduledDevotionals && (scheduledDevotionals || []).length > 0) ? (
                <div className="grid gap-3 text-left text-left text-left text-left">
                    {(scheduledDevotionals || []).map(devo => {
                        const isSelected = isSameDay(parseISO(devo.scheduledDate), viewDate);
                        return (
                            <button
                                key={devo.scheduledDate}
                                onClick={() => { setViewDate(parseISO(devo.scheduledDate)); setIsScheduleViewOpen(false); }}
                                className={cn(
                                    "text-left p-4 rounded-2xl border transition-all relative overflow-hidden group text-left text-left text-left",
                                    isSelected ? "bg-primary/5 border-primary/40 ring-1 ring-primary/20" : "bg-card hover:bg-muted/30 hover:border-primary/10"
                                )}
                            >
                                <div className="flex justify-between items-center mb-1 text-left text-left text-left text-left text-left text-left">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary/70 text-left text-left text-left text-left text-left">{format(parseISO(devo.scheduledDate), 'EEEE, MMM d')}</span>
                                    {isSameDay(parseISO(devo.scheduledDate), new Date()) && <Badge className="bg-white text-primary h-4 px-1.5 font-black uppercase text-[7px] tracking-widest animate-pulse border-none text-left text-left text-left text-left">Today</Badge>}
                                </div>
                                <p className="font-bold text-sm truncate pr-6 text-left text-left text-left text-left">{devo.title}</p>
                                <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity text-left text-left text-left text-left" />
                            </button>
                        );
                    })}
                </div>
            ) : (
                <div className="py-12 text-center text-muted-foreground italic border-2 border-dashed rounded-3xl text-left text-left text-left text-left">
                    <p className="text-sm font-medium text-left text-left text-left text-left">No future words scheduled yet.</p>
                </div>
            )}
        </div>
    );

    return (
        <div className="space-y-6 md:space-y-10 w-full max-w-6xl mx-auto pt-4 text-left text-left text-left text-left">
            <div className="flex flex-col gap-5 px-4 sm:px-0 text-left text-left text-left text-left">
                <div className="flex items-center gap-4 text-left text-left text-left text-left">
                    <Button variant="outline" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 h-10 w-10 text-left text-left text-left text-left"><ArrowLeft className="h-5 w-5 text-left text-left text-left text-left"/></Button>
                    <div className="min-w-0 flex-1 text-left text-left text-left text-left">
                        <h1 className="text-xl sm:text-2xl md:text-3xl font-black font-headline uppercase truncate text-left text-left text-left text-left">{fellowship.name} Arena</h1>
                        <div className="flex items-center gap-2 mt-1 text-left text-left text-left text-left"><Badge variant="secondary" className="uppercase font-bold text-[10px] h-5 text-left text-left text-left text-left">{fellowship.groupType}</Badge></div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left text-left text-left text-left">
                <div className="lg:col-span-2 space-y-8 text-left text-left text-left text-left">
                    <Card className="rounded-none sm:rounded-[2.5rem] bg-primary text-primary-foreground overflow-hidden border-none shadow-xl border-b-8 border-b-white/10 text-left text-left text-left text-left">
                        <CardHeader className="p-6 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 text-left text-left text-left text-left">
                            <div className="space-y-1.5 flex-1 min-w-0 text-left text-left text-left text-left text-left">
                                <div className="flex items-center gap-2 mb-1 opacity-80 text-left text-left text-left text-left text-left"><BookOpen className="h-4 w-4 text-left text-left text-left text-left" /><span className="text-[10px] font-black uppercase tracking-widest text-left text-left text-left text-left text-left">DEVOTIONAL</span></div>
                                <CardTitle className="text-2xl sm:text-3xl font-black font-headline uppercase leading-tight truncate text-left text-left text-left text-left text-left">{activeDevotional?.title || 'No Word Today'}</CardTitle>
                                <p className="text-[10px] font-bold uppercase opacity-70 mt-2 text-left text-left text-left text-left text-left">{format(viewDate, 'EEEE, MMMM d')}</p>
                            </div>
                            {isOrganizer && <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl bg-white/10 border-white/20 text-white text-left text-left text-left text-left text-left" onClick={() => setIsDevotionalDialogOpen(true)}><Edit className="h-5 w-5 text-left text-left text-left text-left text-left" /></Button>}
                        </CardHeader>
                        <CardContent className="px-6 sm:p-10 pb-10 text-left text-left text-left text-left">
                            {activeDevotional ? (
                                <div className="space-y-6 text-left text-left text-left text-left text-left">
                                    <div className="bg-black/20 rounded-[2rem] p-6 sm:p-10 border border-white/10 relative overflow-hidden text-left text-left text-left text-left">
                                        <Quote className="absolute top-4 right-6 h-10 w-10 opacity-5 text-left text-left text-left text-left" />
                                        <p className="text-lg sm:text-xl font-serif italic leading-relaxed text-justify text-left text-left text-left text-left">{activeDevotional.text}</p>
                                        <p className="text-xs font-black uppercase text-right mt-6 tracking-widest opacity-80 text-right text-left text-left text-left">— {activeDevotional.scripture}</p>
                                    </div>
                                    {activeDevotional.prayer && <div className="bg-white/10 rounded-2xl p-6 border border-dashed border-white/20 text-left text-left text-left text-left"><p className="text-sm italic text-left text-left text-left text-left">&ldquo;{activeDevotional.prayer}&rdquo;</p></div>}
                                    <div className="flex items-center gap-3 pt-4 text-left text-left text-left text-left text-left">
                                        <Button onClick={(e) => handleReaction('amen', e)} disabled={isProcessingReaction !== null} variant="outline" size="sm" className={cn("rounded-full h-8 gap-2 bg-white/5 border-white/10 text-white text-left text-left text-left", (activeDevotional.supporters || []).includes(user?.uid || '') && "bg-white/20")}>{isProcessingReaction === 'amen' ? <Loader2 className="h-3.5 w-3.5 animate-spin text-left text-left text-left" /> : <HandHeart className="h-3.5 w-3.5 text-left text-left text-left" />} AMEN</Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-12 bg-white/5 rounded-3xl border-2 border-dashed border-white/10 text-left text-left text-left text-left">
                                    <p className="text-sm opacity-50 italic text-center text-left text-left text-left">No spiritual guidance arranged for this date.</p>
                                    {isOrganizer && <Button variant="secondary" className="mt-6 h-11 px-8 rounded-xl font-black uppercase text-center mx-auto text-left text-left text-left" onClick={() => setIsDevotionalDialogOpen(true)}>PUBLISH WORD</Button>}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="rounded-none sm:rounded-[2.5rem] border-none shadow-sm bg-background border overflow-hidden text-left text-left text-left text-left">
                        <CardHeader className="p-8 border-b bg-muted/5 text-left text-left text-left text-left">
                            <CardTitle className="flex items-center justify-between text-base sm:text-lg font-black uppercase text-left text-left text-left text-left">
                                <span className="flex items-center gap-2 text-left text-left text-left text-left"><Users className="h-5 w-5 text-primary text-left text-left text-left text-left" />Directory</span>
                                <Badge variant="secondary" className="text-left text-left text-left text-left">{(members?.length || 0) + (assignedSouls?.length || 0)}</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0 text-left text-left text-left text-left">
                            {(isMember || isOrganizer) ? (
                                <Tabs defaultValue="believers" className="text-left text-left text-left text-left">
                                    <TabsList className="flex w-full bg-muted/10 h-12 p-0 rounded-none border-b text-left text-left text-left text-left">
                                        <TabsTrigger value="believers" className="flex-1 text-xs font-bold h-full rounded-none text-center text-left text-left text-left">Believers ({members?.length || 0})</TabsTrigger>
                                        <TabsTrigger value="souls" className="flex-1 text-xs font-bold h-full rounded-none text-center text-left text-left text-left">Converts ({assignedSouls?.length || 0})</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="believers" className="p-6 text-left text-left text-left text-left text-left">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left text-left text-left text-left text-left text-left">
                                            {(members || []).map(m => (
                                                <div key={m.id} className="flex items-center gap-3 p-3 rounded-2xl border bg-muted/5 group text-left text-left text-left text-left text-left">
                                                    <LiveMemberAvatar userId={m.userId} fallbackInitials={m.firstName?.charAt(0)} className="h-10 w-10 border shadow-sm shrink-0 text-left text-left text-left" />
                                                    <div className="flex-1 min-w-0 text-left text-left text-left text-left text-left text-left">
                                                        <p className="font-black text-sm uppercase truncate text-left text-left text-left text-left text-left">{m.firstName} {m.lastName}</p>
                                                        {m.userId === fellowship.organizerId && <span className="text-[8px] font-black uppercase text-primary text-left text-left text-left text-left text-left">Organizer</span>}
                                                    </div>
                                                    {isOrganizer && m.userId !== user?.uid && <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-40 hover:opacity-100 text-left text-left text-left text-left text-left" onClick={() => setMemberToRemove(m)}><UserMinus className="h-4 w-4 text-left text-left text-left text-left" /></Button>}
                                                </div>
                                            ))}
                                        </div>
                                    </TabsContent>
                                    <TabsContent value="souls" className="p-6 text-left text-left text-left text-left text-left">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left text-left text-left text-left text-left text-left">
                                            {(assignedSouls || []).map(s => (
                                                <div key={s.id} className="flex items-center gap-3 p-3 rounded-2xl border bg-primary/5 text-left text-left text-left text-left text-left text-left">
                                                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20 text-left text-left text-left text-left text-left"><Heart className="h-5 w-5 text-primary fill-current text-left text-left text-left text-left text-left" /></div>
                                                    <div className="flex-1 min-w-0 text-left text-left text-left text-left text-left text-left">
                                                        <button onClick={() => setHistorySoulId(s.id)} className="font-black text-sm uppercase truncate hover:text-primary transition-colors text-left w-full text-left text-left text-left text-left text-left">{s.firstName} {s.lastName}</button>
                                                        <div className="flex items-center gap-2 mt-0.5 text-left text-left text-left text-left text-left"><Badge variant="secondary" className="h-4 text-[7px] font-black uppercase text-left text-left text-left text-left text-left">{s.status}</Badge></div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            ) : <div className="p-12 text-center text-muted-foreground italic text-left text-left text-left text-left">Join this group to access the directory.</div>}
                        </CardContent>
                    </Card>

                    <div ref={commentsAreaRef} className="pt-8 text-left text-left text-left text-left">
                        <Card className="rounded-none sm:rounded-[2rem] border-none shadow-sm overflow-hidden bg-background text-left text-left text-left text-left">
                            <CommentSectionLazy path={`fellowships/${fellowshipId}/devotionals/${viewDateStr}/comments`} inline />
                        </Card>
                    </div>
                </div>

                <div className="space-y-8 px-4 sm:px-0 text-left text-left text-left text-left">
                    <Card className="rounded-3xl border shadow-sm bg-background border-b-8 border-b-primary/10 text-left text-left text-left text-left">
                        <CardHeader className="pb-3 text-left text-left text-left text-left"><CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2 text-left text-left text-left text-left"><Calendar className="h-4 w-4 text-primary text-left text-left text-left text-left" />Gathering Details</CardTitle></CardHeader>
                        <CardContent className="space-y-4 text-left text-left text-left text-left">
                            <div className="p-4 rounded-2xl bg-muted/20 border border-dashed text-left text-left text-left text-left text-left"><p className="text-[8px] font-black uppercase text-muted-foreground mb-1 text-left text-left text-left text-left text-left">Schedule</p><p className="font-black text-sm text-left text-left text-left text-left text-left">{fellowship.schedule}</p></div>
                            <div className="p-4 rounded-2xl bg-muted/20 border border-dashed text-left text-left text-left text-left text-left"><p className="text-[8px] font-black uppercase text-muted-foreground mb-1 text-left text-left text-left text-left text-left">Area</p><p className="font-black text-sm flex items-center gap-2 text-left text-left text-left text-left text-left text-left"><MapPin className="h-4 w-4 text-primary text-left text-left text-left text-left text-left" /> {fellowship.location}</p></div>
                            {(isMember || isOrganizer) && fellowship.streamUrl && <Button asChild className="w-full h-12 font-black rounded-xl shadow-lg text-center text-left text-left text-left text-left text-left"><NextLink href={fellowship.streamUrl} target="_blank" className="text-center text-left text-left text-left text-left text-left text-left"><PlayCircle className="mr-2 h-5 w-5 text-left text-left text-left text-left text-left" />JOIN MEETING</NextLink></Button>}
                        </CardContent>
                    </Card>
                </div>
            </div>

            {isDevotionalDialogOpen && (
                <Dialog open={isDevotionalDialogOpen} onOpenChange={setIsDevotionalDialogOpen}>
                    <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl text-left text-left text-left text-left">
                        <div className="p-8 border-b bg-muted/10 shrink-0 text-left text-left text-left text-left text-left"><DialogHeader className="text-left text-left text-left text-left text-left"><DialogTitle className="text-2xl font-black font-headline uppercase tracking-tight text-left text-left text-left text-left text-left">Daily Word Hub</DialogTitle><DialogDescription className="text-sm font-medium mt-1 text-left text-left text-left text-left text-left">Publish spiritual nourishment for your group.</DialogDescription></DialogHeader></div>
                        <ScrollArea className="flex-1 min-h-0 p-8 text-left text-left text-left text-left">
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(handleSaveDevotional)} className="space-y-6 text-left text-left text-left text-left">
                                    <FormField control={form.control} name="scheduledDate" render={({ field }) => (<FormItem className="text-left text-left text-left text-left"><FormLabel className="text-left text-left text-left text-left text-left">Date</FormLabel><FormControl className="text-left text-left text-left text-left text-left"><Input type="date" {...field} className="h-12 rounded-xl bg-muted/20 border-none text-left text-left text-left text-left text-left" /></FormControl></FormItem>)} />
                                    <FormField control={form.control} name="title" render={({ field }) => (<FormItem className="text-left text-left text-left text-left text-left"><FormLabel className="text-left text-left text-left text-left text-left text-left">Title</FormLabel><FormControl className="text-left text-left text-left text-left text-left text-left text-left"><Input placeholder="e.g., Favor & Grace" {...field} className="h-12 rounded-xl bg-muted/20 border-none font-bold text-left text-left text-left text-left text-left text-left" /></FormControl></FormItem>)} />
                                    <FormField control={form.control} name="scripture" render={({ field }) => (<FormItem className="text-left text-left text-left text-left text-left text-left"><FormLabel className="text-left text-left text-left text-left text-left text-left text-left">Scripture</FormLabel><FormControl className="text-left text-left text-left text-left text-left text-left text-left text-left"><Input placeholder="e.g., Psalm 23:1" {...field} className="h-12 rounded-xl bg-muted/20 border-none text-left text-left text-left text-left text-left text-left text-left" /></FormControl></FormItem>)} />
                                    <FormField control={form.control} name="text" render={({ field }) => (<FormItem className="text-left text-left text-left text-left text-left text-left text-left text-left"><FormLabel className="text-left text-left text-left text-left text-left text-left text-left text-left">Message</FormLabel><FormControl className="text-left text-left text-left text-left text-left text-left text-left text-left text-left"><Textarea placeholder="Share the revelation..." className="min-h-[120px] rounded-xl bg-muted/20 border-none text-base text-left text-left text-left text-left text-left text-left text-left" {...field} /></FormControl></FormItem>)} />
                                    <Button type="submit" disabled={isSavingDevotional} className="w-full h-14 rounded-2xl font-black shadow-xl uppercase tracking-widest text-center text-left text-left text-left text-left text-left">{isSavingDevotional && <Loader2 className="mr-2 h-4 w-4 animate-spin text-left text-left text-left text-left text-left" />}PUBLISH WORD</Button>
                                </form>
                            </Form>
                        </ScrollArea>
                    </DialogContent>
                </Dialog>
            )}

            {isScheduleViewOpen && (
                <Dialog open={isScheduleViewOpen} onOpenChange={setIsScheduleViewOpen}>
                    <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl text-left text-left text-left text-left">
                        <div className="p-8 border-b bg-muted/10 shrink-0 text-left text-left text-left text-left text-left text-left"><DialogHeader className="text-left text-left text-left text-left text-left text-left"><DialogTitle className="text-2xl font-black font-headline uppercase tracking-tight text-left text-left text-left text-left text-left text-left">Worship Schedule</DialogTitle><DialogDescription className="text-sm font-medium mt-1 text-left text-left text-left text-left text-left text-left text-left">Browse upcoming devotionals and gatherings.</DialogDescription></DialogHeader></div>
                        <ScrollArea className="flex-1 min-h-0 p-8 text-left text-left text-left text-left text-left">
                            {ScheduleList}
                        </ScrollArea>
                    </DialogContent>
                </Dialog>
            )}

            <ViewHistoryDialogLazy soul={activeSoul} isOpen={!!historySoulId} onOpenChange={(open) => !open && setHistorySoulId(null)} />
            <LogFollowUpDialogLazy soul={activeSoul} isOpen={!!followUpSoulId} onOpenChange={(open) => !open && setFollowUpSoulId(null)} onFollowUpLogged={() => setFollowUpSoulId(null)} userProfile={userProfile} />
            
            <Drawer open={isLogSoulOpen} onOpenChange={setIsLogSoulOpen}>
                <DrawerContent className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem] text-left text-left text-left text-left text-left">
                    <div className="p-8 border-b flex-shrink-0 bg-muted/10 text-left text-left text-left text-left text-left text-left flex items-center justify-between gap-4">
                        <DrawerHeader className="text-left flex-shrink-0 p-0 text-left text-left text-left text-left text-left">
                            <DrawerTitle className="text-2xl font-black font-headline text-left text-left text-left text-left text-left">Log Convert</DrawerTitle>
                            <DrawerDescription className="text-sm font-medium mt-1 text-left text-left text-left text-left text-left">Record a new life won to this community.</DrawerDescription>
                        </DrawerHeader>
                        <Button variant="outline" size="icon" className="rounded-full h-9 w-9 shrink-0 border bg-background text-left text-left text-left text-left text-left" onClick={() => setIsLogSoulOpen(false)}>
                            <X className="h-5 w-5 text-left text-left text-left text-left text-left" />
                        </Button>
                    </div>
                    <ScrollArea className="flex-1 min-h-0 p-8 text-left text-left text-left text-left text-left">
                        <LogSoulFormLazy onSoulLogged={() => setIsLogSoulOpen(false)} fellowships={[]} campaigns={[]} defaultFellowship={fellowship?.groupType === 'Fellowship' ? fellowship : undefined} defaultAssociation={fellowship?.groupType === 'Association' ? fellowship : undefined} />
                    </ScrollArea>
                </DrawerContent>
            </Drawer>

            <AlertDialog open={!!memberToRemove} onOpenChange={(open) => !open && setMemberToRemove(null)}>
                <AlertDialogContent className="rounded-3xl p-8 text-left text-left text-left text-left">
                    <AlertDialogHeader className="text-left text-left text-left text-left">
                        <AlertDialogTitle className="text-2xl font-black font-headline text-left text-left text-left text-left text-left">Remove Member?</AlertDialogTitle>
                        <AlertDialogDescription className="text-sm font-medium text-left text-left text-left text-left text-left">Are you sure you want to remove {memberToRemove?.firstName} from this community?</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-3 mt-6 text-left text-left text-left text-left">
                        <AlertDialogCancel disabled={isProcessingRemoval} className="rounded-2xl h-12 font-bold text-left text-left text-left text-left">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteMember} disabled={isProcessingRemoval} className="bg-destructive hover:bg-destructive/90 rounded-2xl h-12 font-bold text-center text-left text-left text-left text-left">
                          {isProcessingRemoval && <Loader2 className="mr-2 h-4 w-4 animate-spin text-left text-left text-left text-left text-left" />}
                          Confirm Removal
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={!!soulToUnassign} onOpenChange={(open) => !open && setSoulToUnassign(null)}>
                <AlertDialogContent className="rounded-3xl p-8 text-left text-left text-left text-left text-left">
                  <AlertDialogHeader className="text-left text-left text-left text-left text-left">
                    <AlertDialogTitle className="text-2xl font-black font-headline text-left text-left text-left text-left text-left">Unassign Convert?</AlertDialogTitle>
                    <AlertDialogDescription className="text-sm font-medium text-left text-left text-left text-left text-left">Remove {soulToUnassign?.firstName} from this shared list?</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="gap-3 mt-6 text-left text-left text-left text-left text-left">
                    <AlertDialogCancel className="rounded-xl h-11 font-bold text-left text-left text-left text-left text-left text-left">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleRemoveSoul} disabled={isProcessingRemoval} className="bg-destructive hover:bg-destructive/90 rounded-xl h-11 font-bold text-center text-left text-left text-left text-left">{isProcessingRemoval && <Loader2 className="mr-2 h-4 w-4 animate-spin text-left text-left text-left text-left text-left" />}Confirm Unassign</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
