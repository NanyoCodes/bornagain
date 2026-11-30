'use client';

import { useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Chat, Notification } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format, isToday } from 'date-fns';
import { useMemo } from 'react';
import { MessagesSquare, Users, MessageSquare, ArrowLeft, Store, ChevronRight, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { ChatParticipantsDialog } from '@/components/chat/participants-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';

function ChatListItem({ chat, currentUserId, isUnread }: { chat: Chat, currentUserId: string, isUnread: boolean }) {
    const router = useRouter();
    const lastUpdatedAt = useMemo(() => chat.lastUpdatedAt?.toDate ? chat.lastUpdatedAt.toDate() : new Date(), [chat.lastUpdatedAt]);

    const containerClasses = cn(
        "block hover:bg-primary/[0.02] active:bg-muted/80 transition-all cursor-pointer border-b last:border-0 group/item text-left",
        isUnread ? "bg-primary/[0.04] border-l-4 border-l-primary shadow-sm" : "border-l-4 border-l-transparent"
    );

    const dateDisplay = isToday(lastUpdatedAt) ? format(lastUpdatedAt, 'p') : format(lastUpdatedAt, 'MM/dd/yy');

    if (chat.isGroupChat) {
        return (
            <div onClick={() => router.push(`/chats/${chat.id}`)} className={containerClasses}>
                <div className="flex items-center gap-4 p-4 sm:p-6 text-left">
                    <div className="relative shrink-0 text-left">
                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center border-2 border-indigo-500/20 group-hover/item:scale-105 transition-transform text-left">
                            <Users className={cn("h-6 w-6 text-indigo-600 text-left", isUnread && "animate-pulse")} />
                        </div>
                        {isUnread && <div className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-primary border-4 border-background shadow-xl animate-pulse text-left" />}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                        <div className="flex justify-between items-baseline gap-2 mb-1 text-left">
                            <h3 className={cn(
                                "font-black text-sm sm:text-base uppercase tracking-tight truncate text-left", 
                                isUnread ? "text-primary" : "text-foreground"
                            )}>
                                {chat.campaignTitle}
                            </h3>
                            <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground/60 whitespace-nowrap shrink-0 text-left">
                                {dateDisplay}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 mb-1 text-left">
                            <ChatParticipantsDialog chat={chat}>
                                <button className="text-[10px] text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5 font-bold uppercase tracking-widest text-left" onClick={(e) => e.stopPropagation()}>
                                    <Users className="h-3 w-3 text-left" />
                                    {chat.participantIds.length} Members
                                </button>
                            </ChatParticipantsDialog>
                            <span className="text-[10px] text-muted-foreground opacity-30 text-left">•</span>
                            <span className="text-[9px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-500/10 px-1.5 rounded text-left">Group Crusade</span>
                        </div>
                        <p className={cn(
                            "text-xs sm:text-sm truncate leading-relaxed text-left", 
                            isUnread ? "text-foreground font-black" : "text-muted-foreground font-medium"
                        )}>
                            {chat.hasMessages ? 'Tap to view mission logs...' : 'Mobilize the workforce!'}
                        </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/20 group-hover/item:translate-x-1 group-hover/item:text-primary transition-all shrink-0 text-left" />
                </div>
            </div>
        )
    }
    
    const otherParticipantId = chat.participantIds.find(id => id !== currentUserId);
    if (!otherParticipantId) return null;

    const otherParticipantInfo = chat.participantInfo[otherParticipantId];
    if (!otherParticipantInfo) return null;

    return (
        <div onClick={() => router.push(`/chats/${chat.id}`)} className={containerClasses}>
            <div className="flex items-center gap-4 p-4 sm:p-6 text-left text-left text-left">
                <div className="relative shrink-0 text-left">
                    <Dialog>
                        <DialogTrigger asChild onClick={(e) => e.stopPropagation()} disabled={!otherParticipantInfo.photoURL}>
                            <Avatar className={cn(
                                "h-12 w-12 sm:h-14 sm:w-14 border-2 shadow-xl transition-all active:scale-95 group-hover/item:scale-105 text-left", 
                                otherParticipantInfo.photoURL ? "cursor-pointer border-primary/10" : "border-muted",
                                !isUnread && "grayscale-[0.5]"
                            )}>
                                <AvatarImage src={otherParticipantInfo.photoURL} className="object-cover text-left" />
                                <AvatarFallback className="font-black bg-primary/5 text-primary text-sm text-left text-left">
                                    {otherParticipantInfo.firstName?.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                        </DialogTrigger>
                        {otherParticipantInfo.photoURL && (
                            <DialogContent className="p-0 bg-black/95 border-none sm:max-w-[95vw] h-dvh rounded-none flex items-center justify-center text-left" onClick={(e) => e.stopPropagation()}>
                                <div className="sr-only text-left">
                                    <DialogHeader className="text-left text-left"><DialogTitle>Identity Preview</DialogTitle></DialogHeader>
                                </div>
                                <div className="relative h-full w-full flex items-center justify-center p-4 text-left">
                                    <div className="relative h-full w-full max-h-[85vh] max-w-[90vw] sm:max-w-[80vw] flex items-center justify-center text-left">
                                        <Image 
                                            src={otherParticipantInfo.photoURL} 
                                            alt={otherParticipantInfo.firstName} 
                                            fill 
                                            className="object-contain shadow-2xl ring-4 ring-white/10 text-left" 
                                            unoptimized 
                                        />
                                    </div>
                                </div>
                            </DialogContent>
                        )}
                    </Dialog>
                    {isUnread && <div className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-primary border-4 border-background shadow-xl animate-pulse text-left text-left" />}
                </div>
                <div className="flex-1 min-w-0 text-left text-left text-left text-left">
                    <div className="flex justify-between items-baseline gap-2 mb-1 text-left text-left text-left text-left text-left">
                        <h3 className={cn(
                            "font-black text-sm sm:text-base uppercase tracking-tight truncate text-left text-left", 
                            isUnread ? "text-primary" : "text-foreground"
                        )}>
                            {otherParticipantInfo.firstName} {otherParticipantInfo.lastName}
                        </h3>
                        <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground/60 whitespace-nowrap shrink-0 text-left text-left text-left">
                            {dateDisplay}
                        </span>
                    </div>
                    <div className="text-[9px] sm:text-[10px] text-muted-foreground truncate font-bold flex items-center gap-2 mb-1 uppercase tracking-widest text-left text-left text-left text-left">
                       {chat.vendorId ? (
                          <>
                            <Store className="h-3 w-3 text-primary shrink-0 text-left" />
                            <span className="truncate italic text-left text-left">Kingdom Provider Hub</span>
                          </>
                       ) : chat.campaignTitle ? (
                          <>
                            <Target className="h-3 w-3 text-primary shrink-0 text-left" />
                            <span className="truncate italic text-left text-left text-left">"{chat.campaignTitle}"</span>
                          </>
                        ) : (
                          <span className="font-black opacity-60 text-left text-left text-left text-left">Partner Interaction</span>
                        )}
                    </div>
                    <p className={cn(
                        "text-xs sm:text-sm truncate leading-relaxed text-left text-left text-left text-left", 
                        isUnread ? "text-foreground font-black" : "text-muted-foreground font-medium"
                    )}>
                        {chat.hasMessages ? 'Tap to enter sanctuary...' : 'Share a word of encouragement!'}
                    </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground/20 group-hover/item:translate-x-1 group-hover/item:text-primary transition-all shrink-0 text-left text-left text-left" />
            </div>
        </div>
    )
}


export default function ChatsPage() {
    const { user, loading: userLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();
    const logo = PlaceHolderImages.find(img => img.id === 'logo');

    const chatsQuery = useMemo(() => {
        if (!user?.uid) return null;
        return query(
            collection(firestore, 'chats'),
            where('participantIds', 'array-contains', user.uid)
        );
    }, [user?.uid, firestore]);
    const { data: allChats, loading: loadingChats } = useCollection<Chat>(chatsQuery);

    const notificationsQuery = useMemo(() => {
        if (!user?.uid) return null;
        return query(
            collection(firestore, `users/${user.uid}/notifications`),
            where('isRead', '==', false),
            where('type', '==', 'new_chat_message')
        );
    }, [user?.uid, firestore]);
    const { data: unreadNotifications, loading: loadingNotifications } = useCollection<Notification>(notificationsQuery);

    const loading = userLoading || loadingChats || loadingNotifications;

    const unreadChatIds = useMemo(() => {
        if (!unreadNotifications) return new Set<string>();
        const chatIds = new Set<string>();
        unreadNotifications.forEach(notif => {
            const match = notif.link?.match(/\/(?:dashboard\/)?chats\/(.*)/);
            if (match && match[1]) {
                chatIds.add(match[1]);
            }
        });
        return chatIds;
    }, [unreadNotifications]);

    const chats = useMemo(() => {
        if (!allChats) return [];
        return allChats
            .sort((a, b) => {
                const isAUnread = unreadChatIds.has(a.id);
                const isBUnread = unreadChatIds.has(b.id);
                if (isAUnread && !isBUnread) return -1;
                if (!isAUnread && isBUnread) return 1;

                const dateA = a.lastUpdatedAt?.toDate ? a.lastUpdatedAt.toDate().getTime() : 0;
                const dateB = b.lastUpdatedAt?.toDate ? b.lastUpdatedAt.toDate().getTime() : 0;
                return dateB - dateA;
            });
    }, [allChats, unreadChatIds]);

    return (
        <div className="flex flex-col h-full w-full bg-background overflow-hidden text-left text-left">
            <div className="flex-shrink-0 p-4 sm:p-6 md:p-8 pb-4 text-left text-left">
                <div className="flex items-center justify-between gap-4 text-left text-left text-left">
                    <div className="flex items-center gap-4 text-left text-left text-left text-left text-left text-left">
                        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 h-10 w-10 border bg-background shadow-sm text-left text-left">
                            <ArrowLeft className="h-6 w-6 text-left text-left" />
                        </Button>
                        <div className="min-w-0 text-left text-left text-left text-left">
                            <div className="flex items-center gap-2 mb-1 text-left text-left text-left">
                                <Sparkles className="h-4 w-4 text-primary text-left text-left text-left" />
                                <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em] text-left text-left text-left">Fellowship Hub</span>
                            </div>
                            <h1 className="text-2xl sm:text-4xl font-black font-headline tracking-tight uppercase truncate text-left text-left text-left">
                                Conversations
                            </h1>
                        </div>
                    </div>
                    {logo && (
                        <Link href="/testimonies" className="shrink-0 transition-transform active:scale-95 text-left text-left text-left text-left">
                            <Avatar className="h-12 w-12 sm:h-14 sm:w-14 border-2 border-primary/20 shadow-xl text-left text-left">
                                <AvatarImage src={logo.imageUrl} alt="BornAgain" className="object-cover text-left" />
                                <AvatarFallback className="font-black bg-primary/10 text-primary text-left">B</AvatarFallback>
                            </Avatar>
                        </Link>
                    )}
                </div>
            </div>

            <div className="flex-1 min-h-0 px-0 sm:px-6 md:px-8 pb-4 text-left text-left">
                <Card className="h-full flex flex-col overflow-hidden border-x-0 sm:border rounded-none sm:rounded-[2.5rem] shadow-2xl bg-card border-y sm:border-y-0 text-left text-left text-left text-left">
                    <ScrollArea className="flex-1 w-full text-left text-left text-left">
                        <div className="flex flex-col text-left text-left text-left text-left">
                            {loading && (
                                <div className="divide-y text-left text-left">
                                    {[...Array(5)].map((_, i) => (
                                        <div key={i} className="flex items-center gap-5 p-6 text-left text-left">
                                            <Skeleton className="h-12 w-12 rounded-2xl shrink-0 text-left text-left text-left" />
                                            <div className="flex-1 space-y-2 min-w-0 text-left text-left text-left">
                                                <Skeleton className="h-5 w-1/3 text-left text-left text-left" />
                                                <Skeleton className="h-4 w-2/3 text-left text-left text-left" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {!loading && chats?.length === 0 && (
                                <div className="flex-1 flex flex-col items-center justify-center py-32 text-center px-10 text-left text-left text-left text-left text-left text-left">
                                    <div className="h-20 w-20 bg-muted/20 rounded-full flex items-center justify-center mb-6 text-left text-left text-left">
                                        <MessageSquare className="h-10 w-10 text-muted-foreground opacity-20 text-left text-left text-left text-left" />
                                    </div>
                                    <h3 className="text-xl font-black font-headline uppercase tracking-tight text-left text-left text-left text-left text-left text-left">Quiet Sanctuary</h3>
                                    <p className="mt-2 text-sm text-muted-foreground max-w-[300px] leading-relaxed italic text-balance text-left text-left text-left text-left text-left text-left">
                                        Your Kingdom conversations will appear here. Join a mission or connect with a partner to start sharing!
                                    </p>
                                </div>
                            )}
                            <div className="flex flex-col text-left text-left text-left text-left">
                                {!loading && user && chats?.map(chat => (
                                    <ChatListItem 
                                        key={chat.id} 
                                        chat={chat} 
                                        currentUserId={user.uid}
                                        isUnread={unreadChatIds.has(chat.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    </ScrollArea>
                </Card>
            </div>
        </div>
    )
}
