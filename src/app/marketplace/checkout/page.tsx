'use client';

import * as React from 'react';
import { useUser, useCollection, useUserProfile, useFirestore } from '@/firebase';
import { collection, query, where, doc, deleteDoc, serverTimestamp, writeBatch, arrayUnion, updateDoc, orderBy } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    ArrowLeft, 
    ShoppingCart, 
    Trash2, 
    Plus, 
    Minus, 
    Loader2, 
    CheckCircle2, 
    Gift,
    Utensils,
    Package,
    MapPin,
    User,
    ShieldCheck,
    Store,
    Info,
    Globe,
    CreditCard,
    HeartHandshake,
    ChevronDown,
    ArrowRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { cn, safeToDate } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select';
import { AppShell } from '@/components/layout/app-shell';
import type { Soul } from '@/lib/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const currencyOptions = [
    { value: 'NGN', label: 'Naira (₦)', symbol: '₦' },
    { value: 'USD', label: 'US Dollar ($)', symbol: '$' },
    { value: 'EUR', label: 'Euro (€)', symbol: '€' },
    { value: 'GBP', label: 'British Pound (£)', symbol: '£' },
    { value: 'GHS', label: 'Ghanaian Cedi (₵)', symbol: '₵' },
    { value: 'KES', label: 'Kenyan Shilling (KSh)', symbol: 'KSh' },
];

const getCurrencySymbol = (code?: string) => {
    return currencyOptions.find(opt => opt.value === code)?.symbol || '₦';
};

function CheckoutPageContent() {
    const { user } = useUser();
    const { userProfile } = useUserProfile();
    const firestore = useFirestore();
    const router = useRouter();
    const { toast } = useToast();

    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [instructions, setInstructions] = React.useState<{ [key: string]: string }>({});

    // Cart Items
    const cartQuery = React.useMemo(() => (user && firestore) ? query(collection(firestore, 'users', user.uid, 'cart')) : null, [user, firestore]);
    const { data: cartItems, loading } = useCollection<any>(cartQuery);

    // Recipient options (Partners + Souls)
    const soulsQuery = React.useMemo(() => (user && firestore) ? query(collection(firestore, 'users', user.uid, 'souls'), orderBy('firstName', 'asc')) : null, [user, firestore]);
    const { data: souls } = useCollection<Soul>(soulsQuery);

    const recipientOptions = React.useMemo(() => {
        const options: { id: string; name: string; photoURL?: string; type: 'soul' | 'partner' }[] = [];
        
        userProfile?.accountabilityPartners?.forEach(p => {
            options.push({ id: p.userId, name: `${p.firstName} ${p.lastName}`.trim(), photoURL: p.photoURL, type: 'partner' });
        });
        
        souls?.forEach(s => {
            if (!options.find(o => o.id === s.id)) {
                options.push({ id: s.id, name: `${s.firstName} ${s.lastName}`.trim(), photoURL: s.photoURL || undefined, type: 'soul' });
            }
        });
        
        return options.sort((a, b) => a.name.localeCompare(b.name));
    }, [userProfile?.accountabilityPartners, souls]);

    const isMissingRecipients = React.useMemo(() => {
        return cartItems?.some(item => !item.soulId);
    }, [cartItems]);

    const totalsByCurrency = React.useMemo(() => {
        const stats: { 
            [key: string]: { 
                items: number; 
                delivery: number; 
                total: number;
                vendorsProcessed: Set<string>;
            } 
        } = {};
        
        cartItems?.forEach(item => {
            const currency = item.currency || 'NGN';
            const vendorId = item.vendorId;

            if (!stats[currency]) {
                stats[currency] = { items: 0, delivery: 0, total: 0, vendorsProcessed: new Set() };
            }
            
            const itemPriceTotal = (item.price || 0) * (item.quantity || 0);
            stats[currency].items += itemPriceTotal;
            
            if (!stats[currency].vendorsProcessed.has(vendorId)) {
                stats[currency].delivery += (item.deliveryFee || 0);
                stats[currency].vendorsProcessed.add(vendorId);
            }
        });

        Object.keys(stats).forEach(curr => {
            stats[curr].total = stats[curr].items + stats[curr].delivery;
        });

        return stats;
    }, [cartItems]);

    const updateQuantity = async (itemId: string, currentQty: number, delta: number) => {
        if (!user?.uid || !firestore) return;
        const itemRef = doc(firestore, 'users', user.uid, 'cart', itemId);
        const newQty = currentQty + delta;
        if (newQty <= 0) {
            await deleteDoc(itemRef);
        } else {
            await updateDoc(itemRef, { quantity: newQty, updatedAt: serverTimestamp() });
        }
    };

    const updateRecipient = async (itemId: string, soulId: string, soulName: string, type: 'soul' | 'partner') => {
        if (!user?.uid || !firestore) return;
        const itemRef = doc(firestore, 'users', user.uid, 'cart', itemId);
        const data = { 
            soulId, 
            soulName, 
            recipientType: type,
            updatedAt: serverTimestamp() 
        };
        await updateDoc(itemRef, data);
        toast({ title: 'Recipient Assigned' });
    };

    const handleRemoveItem = async (itemId: string) => {
        if (!user?.uid || !firestore) return;
        await deleteDoc(doc(firestore, 'users', user.uid, 'cart', itemId));
        toast({ title: 'Removed from package' });
    };

    const handleFinalizeOffering = async () => {
        if (!user || !firestore || !userProfile || !cartItems || cartItems.length === 0) return;
        
        setIsSubmitting(true);
        const batch = writeBatch(firestore);

        try {
            for (const item of cartItems) {
                const orderData: any = {
                    senderId: user.uid,
                    senderName: `${userProfile.firstName} ${userProfile.lastName}`,
                    recipientSoulId: item.soulId || null,
                    recipientName: item.soulName || 'Kingdom Member',
                    recipientType: item.recipientType || 'soul',
                    vendorId: item.vendorId,
                    vendorName: item.vendorName,
                    vendorOwnerId: item.vendorOwnerId,
                    vendorPhotoURL: item.vendorPhotoURL || null,
                    vendorType: item.vendorType || 'meal',
                    mealId: item.id,
                    mealName: item.name,
                    price: item.price,
                    deliveryFee: item.deliveryFee || 0,
                    currency: item.currency || 'NGN',
                    status: 'ordered' as const,
                    instructions: instructions[item.id] || '',
                    createdAt: serverTimestamp(),
                };

                const orderRef = doc(collection(firestore, 'mealGifts'));
                batch.set(orderRef, orderData);

                const vendorNotifRef = doc(collection(firestore, `users/${item.vendorOwnerId}/notifications`));
                batch.set(vendorNotifRef, {
                    userId: item.vendorOwnerId,
                    type: 'new_order',
                    title: 'New Kingdom Offering',
                    message: `${userProfile.firstName} sent a "${item.name}" offering. Check your hub for details!`,
                    link: `/dashboard/marketplace/orders`,
                    isRead: false,
                    createdAt: serverTimestamp(),
                });

                if (item.soulId && (item.recipientType === 'soul' || !item.recipientType)) {
                    const logEntry = {
                        date: new Date(),
                        note: `PROVISION ORDERED: ${item.name} via ${item.vendorName}. Status: ORDERED.`,
                        actions: [item.vendorType === 'gift' ? 'gave_gift' : 'shared_meal'],
                        memberId: user.uid,
                        memberName: `${userProfile.firstName} ${userProfile.lastName}`,
                    };
                    const soulUserRef = doc(firestore, `users/${user.uid}/souls`, item.soulId);
                    const globalSoulRef = doc(firestore, 'souls', item.soulId);
                    
                    const historyUpdate = { 
                        userId: user.uid,
                        followUpLog: arrayUnion(logEntry), 
                        lastUpdatedAt: serverTimestamp() 
                    };

                    batch.set(soulUserRef, historyUpdate, { merge: true });
                    batch.set(globalSoulRef, historyUpdate, { merge: true });
                }

                const cartItemRef = doc(firestore, 'users', user.uid, 'cart', item.id);
                batch.delete(cartItemRef);
            }

            await batch.commit();
            toast({ title: 'Offering Initiated!', description: 'Your provision package has been sent to the providers.' });
            router.push('/dashboard/marketplace/orders');
        } catch (error: any) {
            console.error("Finalize Error:", error);
            errorEmitter.emit('permission-error', new FirestorePermissionError({ path: 'BATCH_WRITE:CHECKOUT_FINALIZE', operation: 'write' }, user));
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center py-32 text-left text-left">
                <Loader2 className="h-12 w-12 animate-spin text-primary text-left text-left" />
                <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-primary animate-pulse text-left text-left text-left">Organizing package...</p>
            </div>
        );
    }

    if (!cartItems || cartItems.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-32 text-center px-8 text-left text-left text-left">
                <div className="h-20 w-20 bg-muted/20 rounded-full flex items-center justify-center mb-6 text-left text-left text-left">
                    <ShoppingCart className="h-10 w-10 text-muted-foreground opacity-20 text-left text-left text-left" />
                </div>
                <h2 className="text-2xl font-black font-headline uppercase tracking-tight text-center text-left text-left">Package is empty</h2>
                <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto text-center text-left text-left text-left">Visit the Provision Hub or Kindness Center to add offerings.</p>
                <div className="flex gap-4 mt-8 justify-center text-left text-left text-left">
                    <Button asChild variant="outline" className="rounded-xl h-11 font-bold text-left text-left text-left">
                        <Link href="/marketplace" className="text-left text-left text-left">Meals Hub</Link>
                    </Button>
                    <Button asChild variant="outline" className="rounded-xl h-11 font-bold text-left text-left text-left">
                        <Link href="/marketplace/gifts" className="text-left text-left text-left">Kindness Hub</Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10 max-w-5xl mx-auto pb-32 text-left text-left text-left">
            <header className="px-4 sm:px-0 space-y-4 pt-4 text-left text-left text-left">
                <div className="flex items-center gap-4 text-left text-left text-left">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 border bg-background shadow-sm text-left text-left text-left">
                        <ArrowLeft className="h-6 w-6 text-left text-left text-left" />
                    </Button>
                    <div className="min-w-0 text-left text-left text-left">
                        <div className="flex items-center gap-2 mb-1 text-left text-left text-left">
                            <ShoppingCart className="h-3.5 w-3.5 text-primary text-left text-left text-left" />
                            <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em] text-left text-left text-left">Kingdom Offering</span>
                        </div>
                        <h1 className="text-3xl sm:text-5xl font-black font-headline uppercase truncate leading-tight text-left text-left text-left">Checkout Hub</h1>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-4 sm:px-0 text-left text-left text-left">
                <div className="lg:col-span-8 space-y-6 text-left text-left text-left text-left">
                    <div className="space-y-4 text-left text-left text-left text-left">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2 text-left text-left text-left">Package Contents</Label>
                        {cartItems.map((item: any) => {
                            const symbol = getCurrencySymbol(item.currency);
                            return (
                                <Card key={item.id} className="rounded-[2rem] border shadow-md bg-card/50 backdrop-blur-sm overflow-hidden border-l-8 border-l-primary/10 transition-all hover:shadow-xl text-left text-left text-left">
                                    <CardContent className="p-6 sm:p-8 flex flex-col gap-6 text-left text-left text-left">
                                        <div className="flex items-start gap-5 text-left text-left text-left">
                                            <Avatar className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl border shadow-inner shrink-0 text-left text-left text-left">
                                                <AvatarImage src={item.photoURL} className="object-cover text-left text-left text-left" />
                                                <AvatarFallback className="bg-primary/5 text-primary font-bold text-left text-left"> {item.name?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0 flex-1 text-left text-left text-left">
                                                <h3 className="font-black text-lg sm:text-xl uppercase tracking-tight truncate leading-tight text-left text-left text-left">{item.name}</h3>
                                                <div className="flex items-center gap-3 mt-2 flex-wrap text-left text-left text-left">
                                                    <Badge variant="secondary" className="h-6 px-2.5 text-[9px] font-black uppercase tracking-widest bg-primary/10 text-primary border-primary/20 text-left text-left">
                                                        {item.vendorType === 'gift' ? <Gift className="h-3 w-3 mr-1.5 text-left" /> : <Utensils className="h-3 w-3 mr-1.5 text-left" />}
                                                        {item.vendorType === 'gift' ? 'GIFT' : 'MEAL'}
                                                    </Badge>
                                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 text-left text-left">
                                                        <Store className="h-3 w-3 text-primary/60 text-left" /> {item.vendorName}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0 text-left text-left">
                                                <p className="text-xl sm:text-2xl font-black text-primary tracking-tighter text-left text-left">{symbol}{item.price.toLocaleString()}</p>
                                                {item.deliveryFee ? <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter text-left text-left">+ {symbol}{item.deliveryFee.toLocaleString()} Delivery</p> : null}
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-6 border-t border-dashed text-left text-left">
                                            <div className="flex flex-col gap-3 min-w-0 flex-1 text-left text-left">
                                                <Label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest ml-1 text-left text-left">Assign Recipient</Label>
                                                <Select 
                                                    value={item.soulId || ''} 
                                                    onValueChange={(val) => {
                                                        const selected = recipientOptions.find(o => o.id === val);
                                                        if (selected) updateRecipient(item.id, selected.id, selected.name, selected.type);
                                                    }}
                                                >
                                                    <SelectTrigger className="h-14 rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-sm text-left text-left">
                                                        <SelectValue placeholder="Select Soul or Partner" className="text-left text-left" />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-2xl border-none shadow-2xl text-left text-left">
                                                        <ScrollArea className="h-64 text-left text-left">
                                                            <div className="p-2 text-left text-left">
                                                                <p className="text-[10px] font-black uppercase text-muted-foreground/60 px-3 py-2 tracking-widest text-left text-left">Active Network</p>
                                                                {recipientOptions.map(opt => (
                                                                    <SelectItem key={opt.id} value={opt.id} className="rounded-xl py-3 px-4 text-sm font-bold text-left text-left">
                                                                        <div className="flex items-center gap-3 text-left text-left">
                                                                            <Avatar className="h-7 w-7 shrink-0 border text-left text-left">
                                                                                <AvatarImage src={opt.photoURL} className="text-left text-left" />
                                                                                <AvatarFallback className="text-[10px] text-left text-left"> {opt.name.charAt(0)}</AvatarFallback>
                                                                            </Avatar>
                                                                            <span className="truncate text-left text-left">{opt.name}</span>
                                                                            <Badge variant="outline" className="text-[7px] font-black uppercase ml-auto text-left text-left">{opt.type}</Badge>
                                                                        </div>
                                                                    </SelectItem>
                                                                ))}
                                                            </div>
                                                        </ScrollArea>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0 text-left text-left">
                                                <div className="flex items-center gap-3 bg-background border-2 rounded-2xl p-1.5 shadow-sm text-left text-left">
                                                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-left" onClick={() => updateQuantity(item.id, item.quantity, -1)}><Minus className="h-4 w-4 text-left"/></Button>
                                                    <span className="w-8 text-center font-black text-sm text-left"> {item.quantity}</span>
                                                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-left" onClick={() => updateQuantity(item.id, item.quantity, 1)}><Plus className="h-4 w-4 text-left"/></Button>
                                                </div>
                                                <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl text-destructive hover:bg-destructive/10 text-left text-left" onClick={() => handleRemoveItem(item.id)}>
                                                    <Trash2 className="h-6 w-6 text-left text-left" />
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="space-y-3 text-left text-left">
                                            <Label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-widest ml-1 text-left text-left">Special Instructions for Provider</Label>
                                            <Textarea 
                                                placeholder="e.g., Deliver by 2PM, please pray with recipient..."
                                                value={instructions[item.id] || ''}
                                                onChange={(e) => setInstructions(prev => ({ ...prev, [item.id]: e.target.value }))}
                                                className="min-h-[100px] rounded-2xl bg-muted/20 border-none shadow-inner text-base p-5 text-left text-left"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-6 text-left text-left text-left text-left">
                    <div className="sticky top-24 text-left text-left text-left">
                        <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-2xl bg-primary text-primary-foreground text-left text-left">
                            <CardHeader className="p-8 pb-4 text-left text-left">
                                <CardTitle className="text-2xl font-black font-headline uppercase tracking-tight text-left text-left">Summary</CardTitle>
                                <CardDescription className="text-primary-foreground/70 font-medium text-left text-left">Finalize your spiritual investment.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8 pt-0 space-y-6 text-left text-left">
                                <div className="space-y-6 text-left text-left">
                                    {Object.entries(totalsByCurrency).map(([curr, data]) => {
                                        const symbol = getCurrencySymbol(curr);
                                        return (
                                            <div key={curr} className="space-y-4 border-b border-white/10 pb-6 last:border-0 text-left text-left">
                                                <div className="flex justify-between items-center text-xs opacity-70 font-bold uppercase tracking-widest text-left text-left">
                                                    <span className="text-left text-left">Items Subtotal</span>
                                                    <span className="text-left text-left">{symbol}{data.items.toLocaleString()}</span>
                                                </div>
                                                {data.delivery > 0 && (
                                                    <div className="flex justify-between items-center text-xs opacity-70 font-bold uppercase tracking-widest text-left text-left">
                                                        <span className="text-left text-left">Delivery Total</span>
                                                        <span className="text-left text-left">{symbol}{data.delivery.toLocaleString()}</span>
                                                    </div>
                                                )}
                                                <div className="flex justify-between items-baseline pt-2 text-left text-left">
                                                    <span className="text-sm font-black uppercase tracking-widest text-left text-left">TOTAL</span>
                                                    <span className="text-3xl font-black tracking-tighter text-left text-left">{symbol}{data.total.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="bg-white/10 p-5 rounded-2xl border border-white/10 flex items-start gap-4 text-left text-left">
                                    <ShieldCheck className="h-6 w-6 shrink-0 mt-0.5 opacity-60 text-left text-left" />
                                    <p className="text-[10px] leading-relaxed font-medium text-left text-left">
                                        Finalizing this order notifies providers immediately. Please coordinate payments directly using their saved details in the Order Hub.
                                    </p>
                                </div>
                            </CardContent>
                            <CardFooter className="p-8 pt-0 text-left text-left">
                                <Button 
                                    onClick={handleFinalizeOffering} 
                                    disabled={isSubmitting || isMissingRecipients} 
                                    size="lg" 
                                    className="w-full h-16 bg-white text-primary hover:bg-white/90 font-black rounded-2xl shadow-2xl tracking-[0.2em] uppercase text-sm text-center text-left text-left"
                                >
                                    {isSubmitting ? (
                                        <div className="flex items-center justify-center gap-3 text-left text-left">
                                            <Loader2 className="h-6 w-6 animate-spin text-left text-left" />
                                            <span>SENDING...</span>
                                        </div>
                                    ) : isMissingRecipients ? (
                                        <span>SELECT RECIPIENTS</span>
                                    ) : (
                                        <span className="flex items-center gap-3 text-left text-left">
                                            FINALIZE OFFERING <ArrowRight className="h-5 w-5 text-left text-left" />
                                        </span>
                                    )}
                                </Button>
                            </CardFooter>
                        </Card>

                        <div className="p-8 rounded-[2.5rem] bg-muted/30 border-2 border-dashed border-primary/20 text-center space-y-4 mt-6 text-left text-left">
                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto text-left text-left">
                                <Info className="h-6 w-6 text-primary text-left text-left" />
                            </div>
                            <p className="text-xs text-muted-foreground font-medium italic leading-relaxed text-balance text-center text-left text-left">
                                "God loves a cheerful giver. Let each one give as he has decided in his heart." <br/>
                                <span className="font-black uppercase tracking-widest text-[9px] mt-2 block text-center text-left text-left">- 2 Cor 9:7</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <AppShell>
            <CheckoutPageContent />
        </AppShell>
    );
}
