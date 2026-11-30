'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useUser, useDoc, useCollection, useFirestore } from '@/firebase';
import {
  collection,
  query,
  addDoc,
  serverTimestamp,
  orderBy,
  doc,
  updateDoc,
  where,
  getDocs,
  deleteDoc,
} from 'firebase/firestore';
import type { Chat, ChatMessage, UserProfile } from '@/lib/types';
import { 
  Loader2, 
  Send, 
  ArrowLeft, 
  X, 
  ChevronDown, 
  MessagesSquare, 
  MoreHorizontal, 
  Trash2, 
  ArrowDownCircle,
  Sparkles,
  Reply
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn, safeToDate } from '@/lib/utils';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { format, isToday, isSameDay } from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ChatParticipantsDialog } from '@/components/chat/participants-dialog';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { motion, AnimatePresence } from 'framer-motion';

function LiveChatAvatar({ userId, fallbackUrl, fallbackInitials, className }: { userId: string, fallbackUrl?: string, fallbackInitials: string, className?: string }) {
    const firestore = useFirestore();
    const userRef = useMemo(() => userId ? doc(firestore, 'users', userId) : null, [firestore, userId]);
    const { data: profile } = useDoc<UserProfile>(userRef);
    const currentPhotoUrl = profile?.photoURL || fallbackUrl;
    
    return (
        <Avatar className={className}>
            <AvatarImage src={currentPhotoUrl} className="object-cover" />
            <AvatarFallback className="font-black bg-primary/10 text-primary">{fallbackInitials}</AvatarFallback>
        </Avatar>
    );
}

export default function ChatPageClient({ chatId }: { chatId: string }) {
    const { user, loading: userLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
    const [showScrollBottom, setShowScrollBottom] = useState(false);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 128)}px`;
        }
    }, [newMessage]);

    const chatDocRef = useMemo(() => {
        if (!user?.uid || !firestore || !chatId) return null;
        return doc(firestore, 'chats', chatId);
    }, [user?.uid, firestore, chatId]);
    const { data: chat, loading: loadingChat } = useDoc<Chat>(chatDocRef);
    
    const messagesQuery = useMemo(() => {
        if (!user?.uid || !firestore || !chatId) return null;
        return query(collection(firestore, 'chats', chatId, 'messages'), orderBy('createdAt', 'asc'));
    }, [user?.uid, firestore, chatId]);
    const { data: messages, loading: loadingMessages } = useCollection<ChatMessage>(messagesQuery, {
        snapshotOptions: { serverTimestamps: 'estimate' }
    });
    
    const loading = userLoading || loadingChat || loadingMessages;

    useEffect(() => {
        if (!user?.uid || !firestore || !chatId) return;
        const markNotificationsAsRead = async () => {
            try {
                const notificationsRef = collection(firestore, `users/${user.uid}/notifications`);
                const q = query(
                    notificationsRef,
                    where('link', 'in', [`/dashboard/chats/${chatId}`, `/chats/${chatId}`]),
                    where('isRead', '==', false)
                );
                const querySnapshot = await getDocs(q);
                if (querySnapshot.empty) return;
                const batch = writeBatch(firestore);
                querySnapshot.forEach(doc => batch.update(doc.ref, { isRead: true }));
                await batch.commit();
            } catch (error) { console.warn("Failed to mark notifications:", error); }
        };
        markNotificationsAsRead();
    }, [user?.uid, firestore, chatId]);

    const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
        if (scrollContainerRef.current) {
            const container = scrollContainerRef.current;
            container.scrollTo({ top: container.scrollHeight, behavior });
        }
    };

    useEffect(() => {
        if (messages && messages.length > 0) {
            const container = scrollContainerRef.current;
            if (container) {
                const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 200;
                if (isNearBottom) scrollToBottom("smooth");
                else setShowScrollBottom(true);
            }
        }
    }, [messages]);

    useEffect(() => {
        if (!loading && messages) {
            const timer = setTimeout(() => scrollToBottom("auto"), 100);
            return () => clearTimeout(timer);
        }
    }, [loading, !!messages]);

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const target = e.currentTarget;
        const isNearBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 150;
        setShowScrollBottom(!isNearBottom);
    };

    const handleBack = () => {
        const soulIdParam = searchParams?.get('soulId');
        if (soulIdParam) router.push(`/souls-won?soulId=${soulIdParam}`);
        else router.push('/chats');
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !user || !firestore || !chatId || isSending || !chat) return;
        setIsSending(true);
        try {
            const messagesRef = collection(firestore, 'chats', chatId, 'messages');
            const newDocData: any = { 
                senderId: user.uid, 
                text: newMessage.trim(), 
                createdAt: serverTimestamp() 
            };
            if (replyingTo) {
                newDocData.replyTo = {
                    messageId: replyingTo.id,
                    text: replyingTo.text?.substring(0, 100) || '',
                    senderFirstName: chat.participantInfo[replyingTo.senderId]?.firstName || 'Believer',
                    senderLastName: chat.participantInfo[replyingTo.senderId]?.lastName || '',
                };
            }
            await addDoc(messagesRef, newDocData);
            await updateDoc(doc(firestore, 'chats', chatId), { lastUpdatedAt: serverTimestamp(), hasMessages: true });
            setNewMessage('');
            setReplyingTo(null);
            scrollToBottom("smooth");
        } catch (error) {
            errorEmitter.emit('permission-error', new FirestorePermissionError({ path: `chats/${chatId}/messages`, operation: 'create' }, user));
        } finally { setIsSending(false); }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage();
    };

    const handleDeleteMessage = async (msgId: string) => {
        if (!user || !firestore) return;
        deleteDoc(doc(firestore, 'chats', chatId, 'messages', msgId))
            .then(() => toast({ title: 'Message Removed' }))
            .catch(() => toast({ variant: 'destructive', title: 'Delete Failed' }));
    };

    const messageGroups = useMemo(() => {
        if (!messages) return [];
        const groups: { date: Date; messages: ChatMessage[] }[] = [];
        messages.forEach(message => {
            const date = safeToDate(message.createdAt);
            if (!date) return;
            const lastGroup = groups[groups.length - 1];
            if (lastGroup && isSameDay(lastGroup.date, date)) lastGroup.messages.push(message);
            else groups.push({ date, messages: [message] });
        });
        return groups;
    }, [messages]);

    if (loading) return <div className="flex h-full w-full items-center justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;
    if (!chat) return <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center"><p>Chat not found.</p><Button asChild variant="outline" className="mt-4"><Link href="/chats">Back to Conversations</Link></Button></div>;

    const otherParticipantId = !chat.isGroupChat ? chat.participantIds.find(id => id !== user?.uid) : null;
    const otherParticipantInfo = otherParticipantId ? chat.participantInfo[otherParticipantId] : null;

    return (
        <div className="flex flex-col w-full h-full min-h-0 bg-background overflow-hidden relative text-left">
            <div className="flex items-center gap-4 p-4 shrink-0 border-b bg-background/80 backdrop-blur-md z-20 text-left">
                <Button variant="ghost" size="icon" onClick={handleBack} className="rounded-full h-10 w-10 border shadow-sm">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                {chat.isGroupChat ? (
                    <div className="flex items-center gap-3 text-left">
                        <Avatar className="h-10 w-10 border-2 border-primary/20 shadow-sm text-left">
                            <AvatarFallback className="font-black bg-primary/10 text-primary text-xs">{chat.participantIds.length}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 text-left">
                            <h2 className="font-black text-sm sm:text-base leading-tight uppercase tracking-tight truncate"> {chat.campaignTitle}</h2>
                            <ChatParticipantsDialog chat={chat}>
                                <button className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors cursor-pointer text-left">
                                    {chat.participantIds.length} Members
                                </button>
                            </ChatParticipantsDialog>
                        </div>
                    </div>
                ) : otherParticipantInfo && otherParticipantId ? (
                   <div className="flex items-center gap-3 flex-grow text-left">
                        <LiveChatAvatar userId={otherParticipantId} fallbackUrl={otherParticipantInfo.photoURL} fallbackInitials={otherParticipantInfo.firstName?.charAt(0) || 'U'} className="h-11 w-11 sm:h-12 sm:w-12 border shadow-sm" />
                        <div className="flex-grow min-w-0 text-left">
                            <h2 className="font-black text-sm sm:text-base uppercase tracking-tight leading-tight truncate"> {otherParticipantInfo.firstName} {otherParticipantInfo.lastName}</h2>
                            <p className="text-[9px] sm:text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate opacity-60">
                                {chat.campaignTitle ? `RE: "${chat.campaignTitle}"` : "Accountability Partner"}
                            </p>
                        </div>
                    </div>
                ) : null}
            </div>

            <div ref={scrollContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto min-h-0 bg-muted/5 relative overscroll-contain text-left scrollbar-hide">
                <div className="px-4 py-8 space-y-2">
                    {!loading && messages?.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-center opacity-40 text-left">
                            <MessagesSquare className="h-12 w-12 mb-4 text-muted-foreground text-left" />
                            <p className="text-xs font-black uppercase tracking-widest text-left">No messages yet</p>
                            <p className="text-[10px] mt-1 text-left">Start the conversation with a word of grace.</p>
                        </div>
                    )}
                    {messageGroups.map((group) => (
                        <div key={group.date.toISOString()} className="relative text-left">
                            <div className="sticky top-0 z-10 flex justify-center my-6 text-left">
                                <div className="px-4 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground bg-background/60 backdrop-blur-md rounded-full border shadow-sm text-left">
                                    {format(group.date, 'PPP')}
                                </div>
                            </div>
                            <div className="space-y-6 text-left">
                                {group.messages.map(msg => {
                                    const senderInfo = chat.participantInfo[msg.senderId];
                                    const isOwnMessage = msg.senderId === user?.uid;
                                    return (
                                        <div key={msg.id} id={`message-${msg.id}`} className={cn("group flex w-full items-end gap-2 text-left", isOwnMessage ? "justify-end" : "justify-start")}>
                                            {!isOwnMessage && senderInfo && (<LiveChatAvatar userId={msg.senderId} fallbackUrl={senderInfo.photoURL} fallbackInitials={senderInfo.firstName?.charAt(0) || 'U'} className="h-7 w-7 border shadow-sm" />)}
                                            <div className="relative flex items-center gap-1 group/bubble text-left">
                                                <div className={cn(
                                                    "relative z-10 rounded-2xl px-4 py-2.5 max-w-[280px] sm:max-w-md break-words flex flex-col shadow-sm transition-all text-left", 
                                                    isOwnMessage 
                                                        ? "bg-primary text-primary-foreground rounded-br-sm shadow-primary/10" 
                                                        : "bg-card border rounded-bl-sm"
                                                )}>
                                                    {msg.replyTo && (
                                                        <div className={cn(
                                                            "mb-2 rounded-xl border-l-4 p-2 text-[10px] leading-tight text-left",
                                                            isOwnMessage ? "bg-black/10 border-white/30" : "bg-muted/50 border-primary/30"
                                                        )}>
                                                            <p className="font-black uppercase tracking-wider mb-1 text-left">{msg.replyTo.senderFirstName}</p>
                                                            <p className="line-clamp-2 opacity-80 text-left">{msg.replyTo.text}</p>
                                                        </div>
                                                    )}
                                                    {chat.isGroupChat && !isOwnMessage && senderInfo && (
                                                        <div className="text-[9px] font-black uppercase tracking-widest text-primary mb-1 text-left">
                                                            {senderInfo.firstName} {senderInfo.lastName}
                                                        </div>
                                                    )}
                                                    <p className="text-sm leading-relaxed text-left">{msg.text}</p>
                                                    <div className={cn(
                                                        "text-[8px] font-bold mt-1 self-end text-left",
                                                        isOwnMessage ? "text-primary-foreground/60" : "text-muted-foreground/60"
                                                    )}>
                                                        {format(safeToDate(msg.createdAt)!, 'p')}
                                                    </div>
                                                </div>
                                                
                                                <div className={cn(
                                                    "flex items-center gap-0.5 opacity-0 group-hover/bubble:opacity-100 transition-all text-left",
                                                    isOwnMessage ? "flex-row-reverse" : "flex-row"
                                                )}>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon" 
                                                        className="h-7 w-7 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/5"
                                                        onClick={() => setReplyingTo(msg)}
                                                    >
                                                        <Reply className="h-3.5 w-3.5" />
                                                    </Button>
                                                    {isOwnMessage && (
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full text-muted-foreground hover:bg-destructive/5 hover:text-destructive">
                                                                    <MoreHorizontal className="h-3.5 w-3.5" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent className="rounded-xl shadow-xl text-left">
                                                                <DropdownMenuItem onSelect={() => handleDeleteMessage(msg.id)} className="text-destructive font-bold text-xs uppercase">
                                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete Message
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <AnimatePresence>
                {showScrollBottom && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.8, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 10 }}
                        className="absolute bottom-24 right-4 z-40 text-left"
                    >
                        <Button 
                            variant="secondary" 
                            size="icon" 
                            className="h-10 w-10 rounded-full shadow-2xl border-2 border-primary/20 bg-background/90 backdrop-blur-sm text-primary"
                            onClick={() => scrollToBottom("smooth")}
                        >
                            <ArrowDownCircle className="h-5 w-5" />
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="shrink-0 border-t p-4 bg-background/95 backdrop-blur-xl md:pb-[calc(env(safe-area-inset-bottom)+1rem)] pb-[calc(env(safe-area-inset-bottom)+4.25rem)] relative z-30 text-left">
                {replyingTo && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-3 rounded-2xl bg-muted/40 border p-3 flex items-start gap-3 relative overflow-hidden group text-left"
                    >
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-primary text-left" />
                        <div className="flex-1 min-w-0 text-left">
                            <p className="text-[10px] font-black uppercase text-primary tracking-widest mb-1 text-left">Replying to {chat.participantInfo[replyingTo.senderId]?.firstName}</p>
                            <p className="text-xs text-muted-foreground line-clamp-2 italic text-left">{replyingTo.text}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full text-muted-foreground opacity-60 hover:opacity-100" onClick={() => setReplyingTo(null)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </motion.div>
                )}
                
                <form onSubmit={handleFormSubmit} className="flex gap-3 w-full items-center text-left">
                    <Textarea
                        ref={textareaRef}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message of grace..."
                        disabled={isSending}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                sendMessage();
                            }
                        }}
                        className="min-h-[2.75rem] max-h-32 py-3 px-5 rounded-[1.5rem] shadow-inner border-muted-foreground/10 text-base resize-none overflow-y-auto bg-muted/20 focus-visible:ring-primary/20 text-left"
                    />
                    <Button 
                        type="submit" 
                        size="icon" 
                        className="h-12 w-12 shrink-0 rounded-[1.25rem] shadow-xl shadow-primary/20 transition-all active:scale-90 bg-primary hover:bg-primary/90 text-left" 
                        disabled={!newMessage.trim() || isSending}
                    >
                        {isSending ? <Loader2 className="h-5 w-5 animate-spin text-left" /> : <Send className="h-5 w-5 fill-current text-left" />}
                    </Button>
                </form>
            </div>
        </div>
    )
}
