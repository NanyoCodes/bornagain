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
    ChevronDown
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

    // Validation: All items must have a recipient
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
            deleteDoc(itemRef).catch(async () => {
              errorEmitter.emit('permission-error', new FirestorePermissionError({ path: itemRef.path, operation: 'delete' }, user));
            });
        } else {
            const data = { quantity: newQty, updatedAt: serverTimestamp() };
            updateDoc(itemRef, data).catch(async () => {
              errorEmitter.emit('permission-error', new FirestorePermissionError({ path: itemRef.path, operation: 'update', requestResourceData: data }, user));
            });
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
        updateDoc(itemRef, data).then(() => {
            toast({ title: 'Recipient Updated' });
        }).catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({ 
                path: itemRef.path, 
                operation: 'update', 
                requestResourceData: data 
            }, user);
            errorEmitter.emit('permission-error', permissionError);
        });
    };

    const handleRemoveItem = async (itemId: string) => {
        if (!user?.uid || !firestore) return;
        const itemRef = doc(firestore, 'users', user.uid, 'cart', itemId);
        deleteDoc(itemRef).then(() => {
            toast({ title: 'Item removed from package' });
        }).catch(async () => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({ path: itemRef.path, operation: 'delete' }, user));
        });
    };

    const handleFinalizeOffering = async () => {
        if (!user || !firestore || !userProfile || !cartItems || cartItems.length === 0) return;
        
        setIsSubmitting(true);
        const batch = writeBatch(firestore);

        try {
            for (const item of cartItems) {
                // Ensure required data is present
                if (!item.vendorOwnerId) {
                  throw new Error(`Vendor data missing for ${item.name}. Please remove and add again.`);
                }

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

                // Only update spiritual history for Souls, not Partners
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
                    
                    // Using set with merge true is more robust as it handles documents that might not exist yet
                    batch.set(soulUserRef, { 
                        followUpLog: arrayUnion(logEntry), 
                        lastUpdatedAt: serverTimestamp() 
                    }, { merge: true });
                    batch.set(globalSoulRef, { 
                        followUpLog: arrayUnion(logEntry), 
                        lastUpdatedAt: serverTimestamp() 
                    }, { merge: true });
                }

                const cartItemRef = doc(firestore, 'users', user.uid, 'cart', item.id);
                batch.delete(cartItemRef);
            }

            await batch.commit();
            toast({ title: 'Offering Initiated!', description: 'Your provision package has been sent to the providers.' });
            router.push('/dashboard/marketplace/orders');
        } catch (error: any) {
            console.error("Finalize Error:", error);
            errorEmitter.emit('permission-error', new FirestorePermissionError({ 
                path: 'BATCH_WRITE:CHECKOUT_FINALIZE', 
                operation: 'write' 
            }, user));
            toast({ variant: 'destructive', title: 'Action Failed', description: error.message || 'Could not process the offering.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center py-32 text-left">
                <Loader2 className="h-12 w-12 animate-spin text-primary text-left" />
                <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-primary animate-pulse text-left">Organizing package...</p>
            </div>
        );
    }

    if (!cartItems || cartItems.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-32 text-center px-8 text-left">
                <div className="h-20 w-20 bg-muted/20 rounded-full flex items-center justify-center mb-6 text-left">
                    <ShoppingCart className="h-10 w-10 text-muted-foreground opacity-20 text-left" />
                </div>
                <h2 className="text-2xl font-black font-headline uppercase tracking-tight text-center text-left">Package is empty</h2>
                <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto text-center text-balance text-left">Visit the Provision Hub or Kindness Center to add offerings.</p>
                <div className="flex gap-4 mt-8 justify-center text-left">
                    <Button asChild variant="outline" className="rounded-xl h-11 font-bold text-left">
                        <Link href="/marketplace" className="text-left">Meals Hub</Link>
                    </Button>
                    <Button asChild variant="outline" className="rounded-xl h-11 font-bold text-left">
                        <Link href="/marketplace/gifts" className="text-left">Kindness Hub</Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10 max-w-4xl mx-auto pb-32 text-left">
            <header className="px-4 sm:px-0 space-y-4 pt-4 text-left">
                <div className="flex items-center gap-4 text-left">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 border bg-background shadow-sm text-left">
                        <ArrowLeft className="h-6 w-6 text-left" />
                    </Button>
                    <div className="min-w-0 text-left">
                        <div className="flex items-center gap-2 mb-1 text-left">
                            <ShoppingCart className="h-3.5 w-3.5 text-primary text-left" />
                            <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em] text-left">Kingdom Offering</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-black font-headline uppercase truncate leading-tight text-left">Checkout Hub</h1>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4 sm:px-0 text-left">
                <div className="lg:col-span-2 space-y-6 text-left">
                    <div className="space-y-4 text-left">
                        <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-2 text-left">Package Items</Label>
                        {cartItems.map((item: any) => {
                            const symbol = getCurrencySymbol(item.currency);
                            return (
                                <Card key={item.id} className="rounded-3xl border-none shadow-sm bg-card/50 backdrop-blur-sm overflow-hidden border-l-4 border-l-primary/10 text-left">
                                    <CardContent className="p-5 flex flex-col gap-5 text-left">
                                        <div className="flex items-start gap-4 text-left">
                                            <Avatar className="h-14 w-14 rounded-2xl border shadow-inner text-left">
                                                <AvatarImage src={item.photoURL} className="object-cover text-left" />
                                                <AvatarFallback className="bg-primary/5 text-primary font-bold text-left"> {item.name?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0 flex-1 text-left">
                                                <h3 className="font-black text-lg uppercase tracking-tight truncate leading-tight text-left">{item.name}</h3>
                                                <div className="flex items-center gap-2 mt-1.5 flex-wrap text-left">
                                                    <Badge variant="secondary" className="h-5 px-1.5 text-[8px] font-black uppercase tracking-widest bg-primary/10 text-primary border-primary/20 text-left">
                                                        {item.vendorType === 'gift' ? <Gift className="h-2 w-2 mr-1 text-left" /> : <Utensils className="h-2 w-2 mr-1 text-left" />}
                                                        {item.vendorType === 'gift' ? 'GIFT' : 'MEAL'}
                                                    </Badge>
                                                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1 text-left">
                                                        <Store className="h-2.5 w-2.5 text-left" /> {item.vendorName}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0 text-left">
                                                <p className="text-lg font-black text-primary tracking-tighter text-left">{symbol}{item.price.toLocaleString()}</p>
                                                {item.deliveryFee ? <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter text-left">+ {symbol}{item.deliveryFee.toLocaleString()} Delivery</p> : null}
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-dashed text-left">
                                            <div className="flex flex-col gap-2 min-w-0 flex-1 text-left">
                                                <Label className="text-[8px] font-black uppercase text-muted-foreground tracking-widest ml-1 text-left">Recipient</Label>
                                                <Select 
                                                    value={item.soulId || ''} 
                                                    onValueChange={(val) => {
                                                        const selected = recipientOptions.find(o => o.id === val);
                                                        if (selected) updateRecipient(item.id, selected.id, selected.name, selected.type);
                                                    }}
                                                >
                                                    <SelectTrigger className="h-10 rounded-xl bg-muted/20 border-none shadow-inner font-bold text-xs text-left">
                                                        <SelectValue placeholder="Select Recipient" className="text-left" />
                                                    </SelectTrigger>
                                                    <SelectContent className="rounded-2xl border-none shadow-2xl text-left">
                                                        <ScrollArea className="h-64 text-left">
                                                            <div className="p-1 text-left">
                                                                <p className="text-[9px] font-black uppercase text-muted-foreground px-2 py-1.5 tracking-widest text-left">Partners & Souls</p>
                                                                {recipientOptions.map(opt => (
                                                                    <SelectItem key={opt.id} value={opt.id} className="rounded-lg text-xs font-bold py-2.5 text-left">
                                                                        <div className="flex items-center gap-3 text-left">
                                                                            <Avatar className="h-6 w-6 shrink-0 border text-left">
                                                                                <AvatarImage src={opt.photoURL} className="text-left" />
                                                                                <AvatarFallback className="text-[8px] text-left"> {opt.name.charAt(0)}</AvatarFallback>
                                                                            </Avatar>
                                                                            <span className="truncate text-left">{opt.name}</span>
                                                                        </div>
                                                                    </SelectItem>
                                                                ))}
                                                                {recipientOptions.length === 0 && (
                                                                    <p className="text-xs text-muted-foreground italic p-4 text-center text-left">No connections found.</p>
                                                                )}
                                                            </div>
                                                        </ScrollArea>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="flex items-center gap-3 text-left">
                                                <div className="flex items-center gap-2 bg-background border rounded-xl p-1 shadow-sm text-left">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-left" onClick={() => updateQuantity(item.id, item.quantity, -1)}><Minus className="h-3.5 w-3.5 text-left"/></Button>
                                                    <span className="w-6 text-center font-black text-xs text-left"> {item.quantity}</span>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-left" onClick={() => updateQuantity(item.id, item.quantity, 1)}><Plus className="h-3.5 w-3.5 text-left"/></Button>
                                                </div>
                                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-destructive hover:bg-destructive/10 text-left" onClick={() => handleRemoveItem(item.id)}>
                                                    <Trash2 className="h-5 w-5 text-left" />
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="space-y-2 text-left">
                                            <Label className="text-[9px] font-black uppercase text-muted-foreground/60 tracking-widest ml-1 text-left">Special Instructions</Label>
                                            <Textarea 
                                                placeholder="e.g., Please deliver by 2PM, specific message for recipient..."
                                                value={instructions[item.id] || ''}
                                                onChange={(e) => setInstructions(prev => ({ ...prev, [item.id]: e.target.value }))}
                                                className="min-h-[80px] rounded-xl bg-muted/20 border-none shadow-inner text-sm text-left"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>

                <div className="space-y-6 text-left">
                    <Card className="rounded-[2rem] overflow-hidden border-none shadow-xl bg-primary text-primary-foreground text-left">
                        <CardHeader className="p-8 pb-4 text-left">
                            <CardTitle className="text-xl font-black uppercase tracking-tight text-left">Summary</CardTitle>
                            <CardDescription className="text-primary-foreground/70 font-medium text-left">Finalize your spiritual investment.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 pt-0 space-y-6 text-left">
                            <div className="space-y-6 text-left">
                                {Object.entries(totalsByCurrency).map(([curr, data]) => {
                                    const symbol = getCurrencySymbol(curr);
                                    return (
                                        <div key={curr} className="space-y-3 border-b border-white/10 pb-6 last:border-0 text-left">
                                            <div className="flex justify-between items-center text-xs opacity-70 font-bold uppercase tracking-widest text-left">
                                                <span className="text-left">Items Subtotal</span>
                                                <span className="text-left">{symbol}{data.items.toLocaleString()}</span>
                                            </div>
                                            {data.delivery > 0 && (
                                                <div className="flex justify-between items-center text-xs opacity-70 font-bold uppercase tracking-widest text-left">
                                                    <span className="text-left">Delivery Total</span>
                                                    <span className="text-left">{symbol}{data.delivery.toLocaleString()}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between items-baseline pt-2 text-left">
                                                <span className="text-sm font-black uppercase tracking-widest text-left">Total in {curr}</span>
                                                <span className="text-3xl font-black tracking-tighter text-left">{symbol}{data.total.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="bg-white/10 p-4 rounded-2xl border border-white/10 flex items-start gap-3 text-left">
                                <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5 opacity-60 text-left" />
                                <p className="text-[10px] leading-relaxed font-medium text-left">
                                    Finalizing this order notifies providers immediately. Please coordinate payments directly using their saved details.
                                </p>
                            </div>
                        </CardContent>
                        <CardFooter className="p-8 pt-0 text-left">
                            <Button 
                                onClick={handleFinalizeOffering} 
                                disabled={isSubmitting || isMissingRecipients} 
                                size="lg" 
                                className="w-full h-14 bg-white text-primary hover:bg-white/90 font-black rounded-2xl shadow-2xl tracking-[0.1em] uppercase text-sm text-center text-left"
                            >
                                {isSubmitting ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>PROCESSING...</span>
                                    </div>
                                ) : isMissingRecipients ? (
                                    <span>SELECT RECIPIENTS</span>
                                ) : (
                                    <span>FINALIZE OFFERING</span>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>

                    <div className="p-6 rounded-[2rem] bg-muted/30 border-2 border-dashed border-primary/20 text-center space-y-4 text-left">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto text-left">
                            <Info className="h-6 w-6 text-primary text-left" />
                        </div>
                        <p className="text-xs text-muted-foreground font-medium italic leading-relaxed text-balance text-center text-left">
                            "God loves a cheerful giver. Let each one give as he has decided in his heart." <br/>
                            <span className="font-black uppercase tracking-widest text-[9px] mt-2 block text-center text-left">- 2 Cor 9:7</span>
                        </p>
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
