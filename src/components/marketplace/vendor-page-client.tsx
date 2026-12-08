'use client';

import * as React from 'react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDoc, useUser, useAuth, useCollection, useUserProfile, useFirestore } from '@/firebase';
import type { VendorProfile, Meal, UserProfile, Soul } from '@/lib/types';
import { collection, query, orderBy, doc, addDoc, serverTimestamp, updateDoc, deleteDoc, writeBatch, getDocs, where, getDoc, setDoc, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
    Search, 
    Store, 
    Utensils, 
    Loader2, 
    Plus,
    Minus,
    MapPin, 
    ChevronRight,
    ShoppingBag,
    ArrowLeft,
    Edit,
    Trash2,
    Gift,
    Package,
    ArrowRight,
    CreditCard,
    X,
    Share2,
    Info,
    Sparkles,
    CheckCircle2,
    ChevronDown,
    Upload,
    Camera,
    PlusCircle,
    ShieldCheck,
    Scale,
    ShieldAlert,
    HelpCircle,
    Quote
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription 
} from '@/components/ui/dialog';
import { 
    Sheet, 
    SheetContent, 
    SheetHeader, 
    SheetTitle, 
    SheetDescription 
} from '@/components/ui/sheet';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogDescription
} from "@/components/ui/alert-dialog";
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useIsMobile } from '@/hooks/use-mobile';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Country, State } from 'country-state-city';
import Image from 'next/image';
import { ImageUpload } from '@/components/common/image-upload';
import Link from 'next/link';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const currencyOptions = [
    { value: 'NGN', label: 'Naira (₦)', symbol: '₦' },
    { value: 'USD', label: 'US Dollar ($)', symbol: '$' },
    { value: 'EUR', label: 'Euro (€)', symbol: '€' },
    { value: 'GBP', label: 'British Pound (£)', symbol: '£' },
    { value: 'GHS', label: 'Ghanaian Cedi (₵)', symbol: '₵' },
    { value: 'KES', label: 'Kenyan Shilling (KSh)', symbol: 'KSh' },
];

const giftStoreCategories = [
    'Bibles & Literature',
    'Books & Manuals',
    'Spiritual Tokens',
    'Clothing & Apparel',
    'Art & Decor',
    'Media & Content',
    'Care Packages',
    'Miscellaneous'
];

const vendorCategories = [
    'Local Delivery',
    'Bakery',
    'Restaurant',
    'Healthy Options',
    'Catering',
    'Miscellaneous'
];

const getCurrencySymbol = (code?: string) => {
    return currencyOptions.find(opt => opt.value === code)?.symbol || '₦';
};

function ProductDetailsDialog({ 
    item, 
    vendor, 
    isOpen, 
    onOpenChange, 
    onAddToCart,
    cartItem,
    onUpdateQuantity
}: { 
    item: Meal | null, 
    vendor: VendorProfile, 
    isOpen: boolean, 
    onOpenChange: (open: boolean) => void,
    onAddToCart: (item: Meal) => void,
    cartItem: any,
    onUpdateQuantity: (id: string, qty: number, delta: number) => void
}) {
    if (!item) return null;

    const symbol = getCurrencySymbol(vendor.currency);

    const header = (
        <div className="p-8 border-b bg-muted/10 shrink-0 text-left">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 opacity-40">
                    <ChevronDown className="h-4 w-4 animate-bounce" />
                    <span className="text-[8px] font-bold uppercase tracking-widest text-left">Swipe to close</span>
                </div>
                <Button variant="outline" size="icon" className="rounded-full h-9 w-9 shrink-0 border bg-background text-muted-foreground/60 hover:text-foreground text-left" onClick={() => onOpenChange(false)}>
                    <X className="h-5 w-5 text-left" />
                </Button>
            </div>
            <div className="flex items-center gap-2 mb-2 text-left">
                {vendor.vendorType === 'gift' ? <Gift className="h-4 w-4 text-primary text-left" /> : <Utensils className="h-4 w-4 text-primary text-left" />}
                <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em] text-left">Kingdom Offering</span>
            </div>
            <DialogTitle className="text-2xl font-black font-headline uppercase tracking-tight text-left"> {item.name}</DialogTitle>
            <DialogDescription className="text-sm font-medium mt-1 text-left">Full details and provision logistics.</DialogDescription>
        </div>
    );

    const content = (
        <div className="p-8 space-y-8 text-left">
            <div className="relative aspect-video rounded-[2rem] overflow-hidden border-2 shadow-inner bg-muted text-left">
                {item.photoURL ? (
                    <Image src={item.photoURL} alt={item.name} fill className="object-cover text-left" unoptimized />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-left">
                        <Package className="h-16 w-16 text-muted-foreground opacity-10 text-left" />
                    </div>
                )}
                <div className="absolute top-4 right-4 text-left">
                    <Badge className="bg-primary text-white font-black text-xs px-4 h-10 rounded-full shadow-2xl border-none tracking-widest text-left">
                        {symbol}{item.price.toLocaleString()}
                    </Badge>
                </div>
            </div>

            <div className="space-y-4 text-left">
                <div className="flex items-center gap-3 text-left">
                    <Badge variant="secondary" className="h-6 px-3 rounded-full font-black text-[10px] uppercase tracking-widest bg-primary/10 text-primary border-primary/20 text-left">
                        {item.category || 'General'}
                    </Badge>
                    {item.deliveryFee ? (
                        <Badge variant="outline" className="h-6 px-3 rounded-full font-bold text-[9px] uppercase tracking-widest border-muted-foreground/30 text-muted-foreground text-left">
                            + {symbol}{item.deliveryFee.toLocaleString()} Delivery
                        </Badge>
                    ) : (
                        <Badge variant="outline" className="h-6 px-3 rounded-full font-bold text-[9px] uppercase tracking-widest border-green-500/30 text-green-600 bg-green-500/5 text-left">
                            Free Pickup/Delivery
                        </Badge>
                    )}
                </div>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-medium text-left">
                    {item.description || "This item is provided by a verified Kingdom partner to support the needs of the Body."}
                </p>
            </div>

            <div className="bg-muted/20 p-6 rounded-[2rem] border-2 border-dashed border-primary/10 space-y-4 text-left text-left">
                <div className="flex items-start gap-4 text-left text-left">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-left text-left">
                        <Store className="h-5 w-5 text-primary text-left text-left" />
                    </div>
                    <div className="min-w-0 flex-1 text-left text-left">
                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest text-left text-left">Provider</p>
                        <p className="font-black text-sm uppercase truncate text-left text-left">{vendor.businessName}</p>
                    </div>
                </div>
                <p className="text-[10px] text-muted-foreground italic font-medium leading-relaxed text-left text-left">
                    All offerings are coordinated directly with the provider. Once you finalize your package, they will be notified to begin preparation.
                </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-dashed text-left text-left">
                <div className="flex items-center gap-2 mb-2 text-left text-left text-left text-left">
                    <ShieldCheck className="h-4 w-4 text-primary text-left text-left text-left text-left" />
                    <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-left text-left text-left text-left">Kingdom Business Policies</Label>
                </div>
                <Accordion type="single" collapsible className="w-full text-left text-left text-left">
                    <AccordionItem value="refund" className="border-none bg-muted/20 rounded-2xl mb-2 px-4 text-left text-left text-left">
                        <AccordionTrigger className="text-xs font-bold uppercase tracking-tight hover:no-underline py-4 text-left text-left text-left text-left">
                            Refund Policy
                        </AccordionTrigger>
                        <AccordionContent className="text-xs text-muted-foreground leading-relaxed font-medium pb-4 text-left text-left text-left text-left">
                            As a platform facilitating physical provisions for ministry and care, all orders are final once the provider moves the status to 'Preparing'. Financial settlement happens directly between the sender and provider; thus, any refund requests must be handled via the integrated chat. BornAgain Global does not process payments or hold funds.
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="fulfillment" className="border-none bg-muted/20 rounded-2xl mb-2 px-4 text-left text-left text-left">
                        <AccordionTrigger className="text-xs font-bold uppercase tracking-tight hover:no-underline py-4 text-left text-left text-left text-left">
                            Fulfillment & Logistics
                        </AccordionTrigger>
                        <AccordionContent className="text-xs text-muted-foreground leading-relaxed font-medium pb-4 text-left text-left text-left text-left">
                            Fulfillment is managed directly by the providing Kingdom enterprise. Delivery estimates are based on current provider capacity. We strongly recommend using the integrated chat to finalize precise delivery timing or pickup arrangements for your recipient.
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="payment" className="border-none bg-muted/20 rounded-2xl mb-2 px-4 text-left text-left text-left">
                        <AccordionTrigger className="text-xs font-bold uppercase tracking-tight hover:no-underline py-4 text-left text-left text-left text-left">
                            Payment Confirmation
                        </AccordionTrigger>
                        <AccordionContent className="text-xs text-muted-foreground leading-relaxed font-medium pb-4 text-left text-left text-left text-left">
                            Financial settlement and payment verification occur directly between the sender and the provider using the secure credentials found within the Order Hub chat. BornAgain Global facilitates connection and logistical tracking, but is not involved in the actual funds transfer.
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
                <div className="flex items-center justify-center gap-2 opacity-40 py-2 text-left text-left text-left text-left">
                    <Scale className="h-3 w-3 text-left text-left text-left text-left" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-left text-left text-left text-left">Business Integrity Verified</span>
                </div>
            </div>
        </div>
    );

    const footer = (
        <div className="p-8 border-t bg-muted/5 flex flex-col gap-3 shrink-0 text-left text-left text-left">
            {cartItem ? (
                <div className="flex items-center gap-4 bg-primary/10 rounded-2xl p-2 border-2 border-primary/20 text-left text-left text-left text-left">
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl text-primary text-left text-left text-left" onClick={() => onUpdateQuantity(item.id, cartItem.quantity, -1)}>
                        <Minus className="h-5 w-5 text-left text-left text-left" />
                    </Button>
                    <div className="flex-1 text-center text-left text-left text-left text-left">
                        <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1 text-center text-left text-left text-left">In Package</p>
                        <p className="text-xl font-black text-primary text-center text-left text-left text-left text-left">{cartItem.quantity}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl text-primary text-left text-left text-left" onClick={() => onUpdateQuantity(item.id, cartItem.quantity, 1)}>
                        <Plus className="h-5 w-5 text-left text-left text-left" />
                    </Button>
                </div>
            ) : (
                <Button 
                    onClick={() => onAddToCart(item)}
                    size="lg" 
                    className="w-full h-16 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/30 text-center text-left text-left text-left text-left"
                >
                    ADD TO PACKAGE
                </Button>
            )}
            <div className="grid grid-cols-1 gap-3 text-left text-left text-left">
                <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-2xl h-12 font-bold text-center text-left text-left text-left">
                    Back to Store
                </Button>
            </div>
        </div>
    );

    return (
        <Drawer open={isOpen} onOpenChange={onOpenChange}>
            <DrawerContent className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem] text-left sm:max-w-xl sm:mx-auto text-left text-left text-left text-left">
                <DrawerHeader className="p-0 text-left text-left text-left text-left">
                    {header}
                </DrawerHeader>
                <ScrollArea className="flex-grow text-left text-left text-left">
                    {content}
                </ScrollArea>
                {footer}
            </DrawerContent>
        </Drawer>
    );
}

export default function VendorPageClient({ vendorId }: { vendorId: string }) {
    const searchParams = useSearchParams();
    const soulId = searchParams?.get('soulId') || null;
    const soulName = searchParams?.get('soulName') || null;
    
    const { user, loading: userLoading } = useUser();
    const { userProfile } = useUserProfile();
    const firestore = useFirestore();
    const { toast } = useToast();
    const isMobile = useIsMobile();
    const [mounted, setMounted] = useState(false);

    const [itemSearchTerm, setItemSearchTerm] = useState('');

    const cartQuery = useMemo(() => (user && firestore) ? query(collection(firestore, 'users', user.uid, 'cart')) : null, [user, firestore]);
    const { data: cartDocs, loading: cartLoading } = useCollection<any>(cartQuery);

    const cart = useMemo(() => {
        const c: { [key: string]: any } = {};
        cartDocs?.forEach(doc => {
            c[doc.id] = { item: doc, quantity: doc.quantity };
        });
        return c;
    }, [cartDocs]);

    const [isAddMealOpen, setIsAddMealOpen] = useState(false);
    const [isEditVendorOpen, setIsEditVendorOpen] = useState(false);
    const [isDeleteVendorAlertOpen, setIsDeleteVendorAlertOpen] = useState(false);
    const [isDeletingVendor, setIsDeletingVendor] = useState(false);

    const [itemToDelete, setItemToDelete] = useState<Meal | null>(null);
    const [itemToEdit, setItemToEdit] = useState<Meal | null>(null);
    const [viewingItem, setViewingItem] = useState<Meal | null>(null);
    
    const [itemPhotoURL, setItemPhotoURL] = useState('');
    const [vendorUpdatePhotoURL, setVendorUpdatePhotoURL] = useState('');
    
    const [isSubmittingMeal, setIsSubmittingMeal] = useState(false);
    const [isDeletingItem, setIsDeletingItem] = useState(false);
    const [isUpdatingItem, setIsUpdatingItem] = useState(false);
    const [isUpdatingVendor, setIsUpdatingVendor] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    const vendorDocRef = useMemo(() => (firestore && vendorId) ? doc(firestore, 'vendors', vendorId) : null, [firestore, vendorId]);
    const { data: vendor, loading: loadingVendor } = useDoc<VendorProfile>(vendorDocRef);

    useEffect(() => {
        if (vendor?.photoURL) {
            setVendorUpdatePhotoURL(vendor.photoURL);
        }
    }, [vendor]);

    const isOwner = useMemo(() => !!(user?.uid && vendor?.userId && user.uid === vendor.userId), [user, vendor]);

    const isGiftVendor = useMemo(() => vendor?.vendorType === 'gift', [vendor]);
    const centerLabel = useMemo(() => isGiftVendor ? 'Kindness Center' : 'Meals Center', [isGiftVendor]);
    const itemLabel = useMemo(() => isGiftVendor ? 'Product' : 'Meal', [isGiftVendor]);
    const addLabel = useMemo(() => isGiftVendor ? 'ADD NEW PRODUCT' : 'ADD NEW MEAL', [isGiftVendor]);

    const mealsQuery = useMemo(() => {
        if (!firestore || !vendorId) return null;
        return query(collection(firestore, 'vendors', vendorId, 'meals'), orderBy('createdAt', 'desc'));
    }, [firestore, vendorId]);
    const { data: meals, loading: loadingMeals } = useCollection<Meal>(mealsQuery);

    const filteredMeals = useMemo(() => {
        if (!meals) return [];
        if (!itemSearchTerm.trim()) return meals;
        const term = itemSearchTerm.toLowerCase();
        return meals.filter(m => 
            m.name.toLowerCase().includes(term) || 
            m.category?.toLowerCase().includes(term) || 
            m.description?.toLowerCase().includes(term)
        );
    }, [meals, itemSearchTerm]);

    const loading = userLoading || loadingVendor || loadingMeals || cartLoading;

    if (loading || !mounted) return <div className="flex h-full w-full items-center justify-center py-20 text-left text-left text-left"><Loader2 className="animate-spin text-primary text-left text-left text-left" /></div>;

    if (!vendor) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center py-32 text-center px-8 text-left text-left text-left">
                <div className="h-20 w-20 bg-muted/20 rounded-full flex items-center justify-center mb-6 text-left text-left text-left">
                    <Store className="h-10 w-10 text-muted-foreground opacity-20 text-left text-left text-left" />
                </div>
                <h2 className="text-2xl font-black font-headline uppercase tracking-tight text-center text-left text-left text-left">Storefront Not Found</h2>
                <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto text-center text-left text-left text-left">This Kingdom partner may have moved their station or closed their doors.</p>
                <Button variant="outline" className="mt-8 rounded-xl h-11 px-8 font-bold mx-auto block text-left text-left text-left" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4 text-left text-left text-left" /> Go Back
                </Button>
            </div>
        );
    }

    const addToCart = async (item: Meal) => {
        if (!user?.uid || !firestore || !vendor) return;
        const itemRef = doc(firestore, 'users', user.uid, 'cart', item.id);
        const existing = cart[item.id];
        const data = { 
            ...item, 
            vendorName: vendor.businessName, 
            vendorOwnerId: vendor.userId, 
            vendorPaymentDetails: vendor.paymentDetails, 
            vendorPhotoURL: vendor.photoURL, 
            vendorType: vendor.vendorType, 
            currency: vendor.currency || 'NGN', 
            quantity: (existing?.quantity || 0) + 1, 
            updatedAt: serverTimestamp(), 
            soulId, 
            soulName,
            recipientType: soulId ? 'soul' : null 
        };
        setDoc(itemRef, data, { merge: true }).catch((serverError) => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({ path: itemRef.path, operation: 'write', requestResourceData: data }, user));
        });
        toast({ title: 'Added to package' });
    };

    const updateQuantity = async (itemId: string, currentQty: number, delta: number) => {
        if (!user?.uid || !firestore) return;
        const itemRef = doc(firestore, 'users', user.uid, 'cart', itemId);
        const newQty = currentQty + delta;
        if (newQty <= 0) {
          deleteDoc(itemRef).catch((serverError) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({ path: itemRef.path, operation: 'delete' }, user));
          });
        }
        else {
          const data = { quantity: newQty, updatedAt: serverTimestamp() };
          updateDoc(itemRef, data).catch((serverError) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({ path: itemRef.path, operation: 'update', requestResourceData: data }, user));
          });
        }
    };

    const handleShare = async () => {
        if (!vendor) return;
        const shareUrl = `${window.location.origin}/marketplace/vendors/${vendor.id}`;
        const shareData = {
            title: `${vendor.businessName} | BornAgain Global`,
            text: `Support the harvest with physical provisions from ${vendor.businessName}. Browse their offerings on BornAgain Global!`,
            url: shareUrl,
        };

        try {
            if (navigator && navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(shareUrl);
                toast({ title: 'Link Copied', description: 'Store link copied to clipboard.' });
            }
        } catch (e) {}
    };

    const handleUpdateVendor = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !firestore || !vendor) return;
        
        const formData = new FormData(e.currentTarget);
        const businessName = formData.get('businessName') as string;
        const description = formData.get('description') as string;
        const location = formData.get('location') as string;
        const paymentDetails = formData.get('paymentDetails') as string;
        const currency = formData.get('currency') as string;
        const category = formData.get('category') as string;

        if (!businessName) return;

        setIsUpdatingVendor(true);
        const vRef = doc(firestore, 'vendors', vendor.id);
        const updateData = {
            businessName,
            description,
            location,
            paymentDetails,
            currency,
            category,
            photoURL: vendorUpdatePhotoURL || null,
            updatedAt: serverTimestamp(),
        };

        updateDoc(vRef, updateData)
            .then(() => {
                toast({ title: 'Store Updated', description: 'Your business details have been saved.' });
                setIsEditVendorOpen(false);
            })
            .catch(async (serverError) => {
              const permissionError = new FirestorePermissionError({
                path: vRef.path,
                operation: 'update',
                requestResourceData: updateData
              }, user);
              errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => setIsUpdatingVendor(false));
    };

    const handleDeleteVendor = () => {
        if (!user || !firestore || !vendor) return;
        setIsDeletingVendor(true);
        const vRef = doc(firestore, 'vendors', vendor.id);
        
        deleteDoc(vRef)
            .then(() => {
                toast({ title: 'Storefront Removed' });
                router.push(isGiftVendor ? '/marketplace/gifts' : '/marketplace');
            })
            .catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: vRef.path,
                    operation: 'delete'
                }, user);
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => {
                setIsDeletingVendor(false);
                setIsDeleteVendorAlertOpen(false);
            });
    };

    const handleAddMeal = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!firestore || !vendor || !user) return;
        const formData = new FormData(e.currentTarget);
        const name = formData.get('name') as string;
        const price = parseFloat(formData.get('price') as string);
        const deliveryFee = parseFloat(formData.get('deliveryFee') as string) || 0;
        const description = formData.get('description') as string;
        const category = formData.get('category') as string;
        if (!name || isNaN(price)) return;
        setIsSubmittingMeal(true);
        const mRef = collection(firestore, 'vendors', vendorId, 'meals');
        const data = { vendorId, name, price, deliveryFee, description, category, currency: vendor.currency || 'NGN', photoURL: itemPhotoURL || null, createdAt: serverTimestamp() };
        addDoc(mRef, data).then(() => { 
          toast({ title: 'Item Added' }); 
          setIsAddMealOpen(false); 
          setItemPhotoURL(''); 
        }).catch((serverError) => {
          const permissionError = new FirestorePermissionError({
            path: `vendors/${vendorId}/meals`,
            operation: 'create',
            requestResourceData: data
          }, user);
          errorEmitter.emit('permission-error', permissionError);
        }).finally(() => setIsSubmittingMeal(false));
    };

    const handleUpdateItem = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!itemToEdit || !firestore || !user) return;
        const formData = new FormData(e.currentTarget);
        const name = formData.get('name') as string;
        const price = parseFloat(formData.get('price') as string);
        const deliveryFee = parseFloat(formData.get('deliveryFee') as string) || 0;
        const description = formData.get('description') as string;
        const category = formData.get('category') as string;
        if (!name || isNaN(price)) return;
        setIsUpdatingItem(true);
        const mRef = doc(firestore, 'vendors', vendorId, 'meals', itemToEdit.id);
        const data = { name, price, deliveryFee, description, category, photoURL: itemPhotoURL || null, updatedAt: serverTimestamp() };
        updateDoc(mRef, data).then(() => { 
          toast({ title: 'Item Updated' }); 
          setItemToEdit(null); 
          setItemPhotoURL(''); 
        }).catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: mRef.path,
            operation: 'update',
            requestResourceData: data
          }, user);
          errorEmitter.emit('permission-error', permissionError);
        }).finally(() => setIsUpdatingItem(false));
    };

    const handleDeleteItem = () => {
        if (!itemToDelete || !firestore || !user) return;
        setIsDeletingItem(true);
        const mRef = doc(firestore, 'vendors', vendorId, 'meals', itemToDelete.id);
        deleteDoc(mRef).then(() => { 
          toast({ title: 'Item Removed' }); 
          setItemToDelete(null); 
        }).catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: mRef.path,
            operation: 'delete'
          }, user);
          errorEmitter.emit('permission-error', permissionError);
        }).finally(() => setIsDeletingItem(false));
    };

    const cartCountTotal = Object.values(cart).reduce((acc, c) => acc + c.quantity, 0);

    const vendorEditForm = (
        <form onSubmit={handleUpdateVendor} className="text-left text-left text-left">
            <div className="p-8 space-y-6 text-left text-left text-left">
                <div className="space-y-4 text-left text-left text-left">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left">Store Branding</Label>
                  <ImageUpload 
                      initialImageUrl={vendorUpdatePhotoURL} 
                      onUploadComplete={setVendorUpdatePhotoURL} 
                      storagePath="vendor-branding" 
                      cropAspect={21/9}
                  />
                </div>

                <div className="space-y-2 text-left text-left text-left">
                    <Label htmlFor="businessName" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left" required>Business Name</Label>
                    <Input id="businessName" name="businessName" defaultValue={vendor.businessName} className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-left text-left text-left" required />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left text-left text-left">
                    <div className="space-y-2 text-left text-left text-left">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left">Category</Label>
                        <Select name="category" defaultValue={vendor.category || 'Miscellaneous'}>
                            <SelectTrigger className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-left text-left text-left">
                                <SelectValue placeholder="Select Category" className="text-left text-left text-left" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-none shadow-2xl text-left text-left text-left text-left">
                                {(isGiftVendor ? giftStoreCategories : vendorCategories).map(c => (
                                    <SelectItem key={c} value={c} className="rounded-xl font-bold text-left text-left text-left">{c}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 text-left text-left text-left text-left">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left">Base Currency</Label>
                        <Select name="currency" defaultValue={vendor.currency || 'NGN'}>
                            <SelectTrigger className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-left text-left text-left text-left">
                                <SelectValue placeholder="Select Currency" className="text-left text-left text-left text-left" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-none shadow-2xl text-left text-left text-left text-left">
                                {currencyOptions.map(opt => (
                                    <SelectItem key={opt.value} value={opt.value} className="rounded-xl font-bold text-left text-left text-left">{opt.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="space-y-2 text-left text-left text-left text-left">
                    <Label htmlFor="location" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left text-left text-left">Store Location</Label>
                    <Input id="location" name="location" defaultValue={vendor.location || ''} placeholder="City, State, Country" className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-left text-left text-left text-left" />
                </div>

                <div className="space-y-2 text-left text-left text-left text-left">
                    <Label htmlFor="description" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left text-left text-left">About Your Service</Label>
                    <Textarea id="description" name="description" defaultValue={vendor.description || ''} className="min-h-[100px] rounded-2xl bg-muted/20 border-none shadow-inner text-base text-left text-left text-left text-left" />
                </div>

                <div className="space-y-2 text-left text-left text-left text-left text-left">
                    <Label htmlFor="paymentDetails" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2 text-left text-left text-left text-left text-left">
                        <CreditCard className="h-3 w-3 text-left text-left text-left text-left text-left" /> Payment & Coordinate Info
                    </Label>
                    <Textarea id="paymentDetails" name="paymentDetails" defaultValue={vendor.paymentDetails || ''} placeholder="Bank details or pickup instructions..." className="min-h-[80px] rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-left text-left text-left text-left text-left" required />
                </div>
            </div>
            <div className="p-8 border-t bg-muted/5 flex flex-col sm:flex-row gap-3 text-left text-left text-left text-left">
                <Button type="button" variant="outline" onClick={() => setIsEditVendorOpen(false)} className="flex-1 rounded-xl h-12 font-bold text-left text-left text-left text-left">Cancel</Button>
                <Button type="submit" disabled={isUpdatingVendor} className="flex-1 rounded-xl h-12 font-black shadow-lg shadow-primary/20 uppercase tracking-widest text-center text-left text-left text-left text-left">
                    {isUpdatingVendor && <Loader2 className="mr-2 h-4 w-4 animate-spin text-left text-left text-left text-left text-left" />} SAVE STOREFRONT
                </Button>
            </div>
        </form>
    );

    const itemForm = (item?: Meal | null, isEdit = false) => (
        <form onSubmit={isEdit ? handleUpdateItem : handleAddMeal} className="flex flex-col h-full overflow-hidden text-left text-left text-left text-left text-left">
            <ScrollArea className="flex-grow text-left text-left text-left text-left text-left">
                <div className="p-8 space-y-6 text-left text-left text-left text-left text-left text-left">
                    <div className="space-y-4 text-left text-left text-left text-left text-left text-left">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left text-left text-left text-left text-left"> {itemLabel} Visual</Label>
                    <ImageUpload initialImageUrl={itemPhotoURL} onUploadComplete={setItemPhotoURL} storagePath="marketplace-items" cropAspect={4/3} />
                    </div>
                    <div className="space-y-2 text-left text-left text-left text-left text-left text-left text-left">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left text-left text-left text-left text-left text-left"> {itemLabel} Name</Label>
                        <Input name="name" defaultValue={item?.name || ''} placeholder={`e.g. ${isGiftVendor ? 'Study Bible' : 'Full Platter'}`} className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-left text-left text-left text-left text-left text-left text-left" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-left text-left text-left text-left text-left text-left text-left">
                        <div className="space-y-2 text-left text-left text-left text-left text-left text-left text-left text-left">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left text-left text-left text-left text-left text-left text-left">Price ({getCurrencySymbol(vendor.currency)})</Label>
                            <Input name="price" type="number" step="0.01" defaultValue={item?.price || ''} placeholder="0.00" className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-left text-left text-left text-left text-left text-left text-left text-left" required />
                        </div>
                        <div className="space-y-2 text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">Delivery Fee</Label>
                            <Input name="deliveryFee" type="number" step="0.01" defaultValue={item?.deliveryFee || ''} placeholder="0.00" className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left" />
                        </div>
                    </div>
                    <div className="space-y-2 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">Category</Label>
                        <Select name="category" defaultValue={item?.category || (isGiftVendor ? 'Bibles & Literature' : 'Main Course')}>
                            <SelectTrigger className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                                <SelectValue placeholder="Select Category" className="text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-none shadow-2xl text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                                {(isGiftVendor ? giftStoreCategories : [
                                    'Main Course',
                                    'Sides',
                                    'Drinks',
                                    'Desserts',
                                    'Breakfast',
                                    'Snacks',
                                    'Other'
                                ]).map(cat => (
                                    <SelectItem key={cat} value={cat} className="rounded-xl font-bold text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">Description</Label>
                        <Textarea name="description" defaultValue={item?.description || ''} placeholder="Provide details about this offering..." className="min-h-[100px] rounded-2xl bg-muted/20 border-none shadow-inner text-base text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left" />
                    </div>
                </div>
            </ScrollArea>
            <div className="p-8 border-t bg-muted/5 flex flex-col sm:flex-row gap-3 shrink-0 text-left text-left text-left text-left text-left text-left">
                <Button type="button" variant="outline" onClick={() => { setIsAddMealOpen(false); setItemToEdit(null); setItemPhotoURL(''); }} className="flex-1 rounded-xl h-12 font-bold text-left text-left text-left text-left text-left text-left text-left">Cancel</Button>
                <Button type="submit" disabled={isSubmittingMeal || isUpdatingItem} className="flex-1 rounded-xl h-12 font-black shadow-lg uppercase tracking-widest text-center text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                    {(isSubmittingMeal || isUpdatingItem) && <Loader2 className="mr-2 h-4 w-4 animate-spin text-left text-left text-left text-left text-left text-left text-left text-left text-left" />}
                    {isEdit ? 'SAVE CHANGES' : 'ADD TO CATALOG'}
                </Button>
            </div>
        </form>
    );

    const itemSymbol = getCurrencySymbol(vendor.currency);

    return (
        <div className="w-full text-left text-left text-left text-left">
            <div className="space-y-8 pb-32 max-w-4xl mx-auto text-left text-left text-left text-left text-left text-left text-left">
                <div className="px-4 sm:px-0 flex flex-col gap-6 pt-4 text-left text-left text-left text-left text-left text-left text-left">
                    <div className="flex items-center justify-between gap-4 text-left text-left text-left text-left text-left text-left">
                        <div className="flex items-center gap-4 min-w-0 flex-1 text-left text-left text-left text-left text-left text-left text-left">
                            <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 h-10 w-10 border bg-background shadow-sm text-left text-left text-left text-left text-left text-left"><ArrowLeft className="h-6 w-6 text-left text-left text-left text-left text-left text-left" /></Button>
                            <Avatar className="h-12 w-12 sm:h-14 sm:w-14 border-2 border-primary/20 shadow-xl shrink-0 text-left text-left text-left text-left text-left text-left" >
                                <AvatarImage src={vendor.photoURL || undefined} className="object-cover text-left text-left text-left text-left text-left text-left" />
                                <AvatarFallback className="font-black bg-primary/10 text-primary uppercase text-left text-left text-left text-left text-left text-left"> {vendor.businessName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1 text-left text-left text-left text-left text-left text-left text-left text-left">
                                <div className="flex items-center gap-2 mb-1 text-left text-left text-left text-left text-left text-left text-left text-left">
                                    {isGiftVendor ? <Gift className="h-3.5 w-3.5 text-primary text-left text-left text-left text-left text-left text-left text-left text-left" /> : <Utensils className="h-3.5 w-3.5 text-primary text-left text-left text-left text-left text-left text-left text-left text-left" />}
                                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em] text-left text-left text-left text-left text-left text-left text-left">{centerLabel}</span>
                                </div>
                                <h1 className="text-2xl sm:text-4xl font-black font-headline uppercase leading-tight text-left text-left text-left text-left text-left text-left text-left">{vendor.businessName}</h1>
                                {isOwner && (
                                    <div className="flex items-center gap-2 mt-2 text-left text-left text-left text-left text-left text-left text-left">
                                        <Button variant="outline" size="icon" onClick={() => setIsEditVendorOpen(true)} className="h-8 w-8 rounded-full border-primary/20 text-primary hover:bg-primary/5 shadow-md bg-background text-left text-left text-left text-left text-left text-left text-left text-left">
                                            <Edit className="h-4 w-4 text-left text-left text-left text-left text-left text-left text-left text-left text-left" />
                                            <span className="sr-only text-left text-left text-left text-left text-left text-left text-left text-left text-left">Manage Store</span>
                                        </Button>
                                        <Button variant="outline" size="icon" onClick={() => setIsDeleteVendorAlertOpen(true)} className="h-8 w-8 rounded-full border-destructive/20 text-destructive hover:bg-destructive/5 shadow-md bg-background text-left text-left text-left text-left text-left text-left text-left text-left">
                                            <Trash2 className="h-4 w-4 text-left text-left text-left text-left text-left text-left text-left text-left" />
                                            <span className="sr-only text-left text-left text-left text-left text-left text-left text-left text-left text-left">Delete Store</span>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-left text-left text-left text-left text-left text-left text-left">
                            <Button variant="outline" size="icon" className="h-10 w-10 rounded-full shadow-lg border-primary/20 text-primary/60 hover:text-primary text-left text-left text-left text-left text-left text-left" onClick={handleShare}>
                                <Share2 className="h-4 w-4 shrink-0 text-left text-left text-left text-left text-left text-left" />
                            </Button>
                        </div>
                    </div>

                    <div className="relative w-full aspect-[21/9] sm:aspect-[3/1] rounded-[2rem] sm:rounded-[3rem] overflow-hidden shadow-2xl border-4 border-background bg-muted text-left text-left text-left text-left text-left text-left text-left">
                        {vendor.photoURL ? <Image src={vendor.photoURL} alt={vendor.businessName} fill className="object-cover transition-transform duration-700 group-hover:scale-105 text-left text-left text-left text-left text-left text-left text-left" unoptimized /> : <div className="w-full h-full flex flex-col items-center justify-center bg-primary/5 text-left text-left text-left text-left text-left text-left text-left"><Store className="h-16 w-16 text-primary opacity-10 text-left text-left text-left text-left text-left text-left text-left" /></div>}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent text-left text-left text-left text-left text-left text-left text-left" />
                        <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 text-white max-w-full pr-6 text-left text-left text-left text-left text-left text-left text-left">
                            <div className="flex items-center gap-2 opacity-80 mb-2 text-left text-left text-left text-left text-left text-left text-left">
                                <MapPin className="h-3.5 w-3.5 text-primary text-left text-left text-left text-left text-left text-left text-left" />
                                <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-left text-left text-left text-left text-left text-left text-left text-left"> {vendor.location || 'Kingdom Network'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-primary/5 border-2 border-dashed border-primary/10 p-6 rounded-[2rem] flex items-start gap-4 shadow-inner text-left text-left text-left text-left text-left text-left text-left">
                         <div className="flex items-start gap-4 min-w-0 text-left text-left text-left text-left text-left text-left text-left">
                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20 text-left text-left text-left text-left text-left text-left text-left">
                                <Info className="h-6 w-6 text-primary text-left text-left text-left text-left text-left text-left text-left" />
                            </div>
                            <div className="min-w-0 flex-1 text-left text-left text-left text-left text-left text-left text-left">
                                <h3 className="font-black text-lg uppercase tracking-tight leading-tight mb-1 text-left text-left text-left text-left text-left text-left">Covenant Service</h3>
                                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium text-balance text-left text-left text-left text-left text-left text-left text-left">
                                    All transactions are coordinated directly between the sender and provider. By proceeding, you agree to settle payments using the provider's verified credentials.
                                </p>
                            </div>
                         </div>
                    </div>

                    <div className="relative text-left text-left text-left text-left text-left text-left text-left">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground opacity-40 text-left text-left text-left text-left text-left text-left text-left" />
                        <Input placeholder={`Search ${itemLabel.toLowerCase()}s...`} value={itemSearchTerm} onChange={e => setItemSearchTerm(e.target.value)} className="h-12 sm:h-14 pl-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold w-full text-sm sm:text-lg text-left text-left text-left text-left text-left text-left text-left" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4 sm:px-0 text-left text-left text-left text-left text-left text-left text-left text-left">
                    {isOwner && !itemSearchTerm && (
                        <Card className="rounded-[2.5rem] border-2 border-dashed border-primary/20 bg-primary/[0.02] flex flex-col items-center justify-center p-8 text-center cursor-pointer hover:bg-primary/[0.05] transition-all min-h-[280px] shadow-sm text-left text-left text-left text-left text-left text-left text-left text-left" onClick={() => setIsAddMealOpen(true)}>
                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 text-left text-left text-left text-left text-left text-left text-left"><Plus className="h-6 w-6 text-primary text-left text-left text-left text-left text-left text-left text-left" /></div>
                            <h3 className="font-black uppercase tracking-widest text-primary text-xs text-center text-left text-left text-left text-left text-left text-left text-left text-left"> {addLabel}</h3>
                        </Card>
                    )}

                    {filteredMeals.map(meal => {
                        const cartItem = cart[meal.id];
                        return (
                            <Card key={meal.id} className="rounded-[2rem] overflow-hidden border-none shadow-md hover:shadow-xl transition-all group bg-card/50 backdrop-blur-sm flex flex-col h-full text-left text-left text-left text-left text-left text-left text-left text-left" onClick={() => setViewingItem(meal)}>
                                <CardContent className="p-0 text-left text-left text-left text-left text-left text-left text-left">
                                    <div className="aspect-[4/3] relative bg-muted text-left text-left text-left text-left text-left text-left text-left">
                                        {meal.photoURL ? <Image src={meal.photoURL} alt={meal.name} fill className="object-cover transition-transform duration-700 group-hover:scale-105 text-left text-left text-left text-left text-left text-left text-left" unoptimized /> : <div className="w-full h-full flex items-center justify-center text-left text-left text-left text-left text-left text-left text-left">{isGiftVendor ? <Package className="h-12 w-12 text-muted-foreground opacity-10 text-left text-left text-left text-left text-left text-left text-left" /> : <Utensils className="h-12 w-12 text-muted-foreground opacity-10 text-left text-left text-left text-left text-left text-left text-left" />}</div>}
                                        <div className="absolute top-4 right-4 flex flex-col items-end gap-1.5 text-left text-left text-left text-left text-left text-left text-left">
                                            <Badge className="bg-primary text-white font-black text-[10px] px-3 h-8 rounded-full shadow-lg border-none tracking-widest text-left text-left text-left text-left text-left text-left text-left"> {itemSymbol}{meal.price.toLocaleString()}</Badge>
                                            {meal.deliveryFee ? <Badge variant="outline" className="bg-background/80 backdrop-blur-md text-muted-foreground font-black text-[7px] px-1.5 h-4 rounded-full border-none tracking-tighter shadow-sm text-left text-left text-left text-left text-left text-left text-left"> + {itemSymbol}{meal.deliveryFee.toLocaleString()} DEL</Badge> : null}
                                        </div>
                                        {cartItem && <div className="absolute bottom-4 left-4 bg-primary text-white font-black text-xs h-8 w-8 rounded-full flex items-center justify-center shadow-xl animate-in zoom-in text-center text-left text-left text-left text-left text-left text-left text-left"> {cartItem.quantity}</div>}
                                    </div>
                                    <div className="p-4 sm:p-5 space-y-1 flex-grow text-left text-left text-left text-left text-left text-left text-left">
                                        <h3 className="text-base sm:text-lg font-black uppercase tracking-tight truncate leading-tight mb-1 text-left text-left text-left text-left text-left text-left text-left">{meal.name}</h3>
                                        <p className="text-[10px] sm:text-xs text-muted-foreground line-clamp-2 font-medium italic leading-relaxed text-left text-left text-left text-left text-left text-left text-left">{meal.description || `Verified Kingdom service item.`}</p>
                                    </div>
                                </CardContent>
                                <CardFooter className="p-4 sm:p-5 pt-0 flex gap-2 text-left text-left text-left text-left text-left text-left text-left" onClick={(e) => e.stopPropagation()}>
                                    {isOwner && (
                                        <div className="flex gap-2 text-left text-left text-left text-left text-left text-left text-left">
                                            <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl shrink-0 text-left text-left text-left text-left text-left text-left text-left" onClick={() => { setItemPhotoURL(meal.photoURL || ''); setItemToEdit(meal); }}><Edit className="h-4 w-4 text-primary text-left text-left text-left text-left text-left text-left text-left" /></Button>
                                            <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl shrink-0 text-destructive hover:bg-destructive/10 text-left text-left text-left text-left text-left text-left text-left" onClick={() => setItemToDelete(meal)}><Trash2 className="mr-2 h-4 w-4 text-left text-left text-left text-left text-left text-left text-left" /></Button>
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                                        {cartItem ? (
                                            <div className="flex items-center gap-1 bg-muted/30 rounded-xl p-1 border text-left text-left text-left text-left text-left text-left text-left">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-left text-left text-left text-left text-left text-left text-left" onClick={() => updateQuantity(meal.id, cartItem.quantity, -1)}><Minus className="h-3.5 w-3.5 text-left text-left text-left text-left text-left text-left text-left" /></Button>
                                                <span className="flex-1 text-center font-black text-[10px] uppercase tracking-tighter text-center text-left text-left text-left text-left text-left text-left">IN PACKAGE</span>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-left text-left text-left text-left text-left text-left text-left" onClick={() => updateQuantity(meal.id, cartItem.quantity, 1)}><Plus className="h-3.5 w-3.5 text-left text-left text-left text-left text-left text-left text-left" /></Button>
                                            </div>
                                        ) : (
                                            <Button onClick={() => addToCart(meal)} className="w-full h-10 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/10 transition-all active:scale-90 text-center text-left text-left text-left text-left text-left text-left">{soulName ? `FOR ${soulName}` : 'ADD TO PACKAGE'}</Button>
                                        )}
                                    </div>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            </div>
            
            {isOwner && (
                <Drawer open={isEditVendorOpen} onOpenChange={setIsEditVendorOpen}>
                    <DrawerContent className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem] text-left sm:max-w-xl sm:mx-auto text-left text-left text-left text-left text-left text-left text-left text-left">
                        <div className="p-8 border-b bg-muted/10 shrink-0 text-left text-left text-left text-left text-left text-left text-left text-left">
                          <div className="flex items-center gap-2 mb-2 text-left text-left text-left text-left text-left text-left text-left text-left">
                              <Store className="h-5 w-5 text-primary text-left text-left text-left text-left text-left text-left text-left text-left" />
                              <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em] text-left text-left text-left text-left text-left text-left text-left text-left">Storefront Management</span>
                          </div>
                          <DrawerTitle className="text-2xl font-black font-headline uppercase tracking-tight text-left text-left text-left text-left text-left text-left text-left text-left">Manage Store Details</DrawerTitle>
                          <DrawerDescription className="text-sm font-medium mt-1 text-left text-left text-left text-left text-left text-left text-left text-left">Update your branding and coordination info.</DrawerDescription>
                        </div>
                        <ScrollArea className="flex-grow text-left text-left text-left text-left text-left text-left text-left text-left">
                            {vendorEditForm}
                        </ScrollArea>
                    </DrawerContent>
                </Drawer>
            )}

            {isMobile ? (
                <React.Fragment>
                    <Drawer open={isAddMealOpen} onOpenChange={setIsAddMealOpen}>
                        <DrawerContent className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem] text-left sm:max-w-xl sm:mx-auto text-left text-left text-left text-left">
                            <div className="p-8 border-b flex-shrink-0 bg-muted/10 text-left text-left text-left text-left">
                                <div className="flex items-center gap-2 mb-2 text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                                    <PlusCircle className="h-4 w-4 text-primary text-left text-left text-left text-left text-left text-left text-left text-left text-left">Catalog Management</PlusCircle>
                                    <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em] text-primary text-left text-left text-left text-left text-left text-left text-left text-left text-left">Catalog Management</span>
                                </div>
                                <DrawerTitle className="text-2xl font-black font-headline uppercase tracking-tight text-left text-left text-left text-left text-left text-left text-left text-left text-left"> {addLabel}</DrawerTitle>
                                <DrawerDescription className="text-sm font-medium mt-1 text-left text-left text-left text-left text-left text-left text-left text-left text-left">Add a new item to your Kingdom catalog.</DrawerDescription>
                            </div>
                            <div className="flex-grow min-h-0 overflow-hidden text-left text-left text-left text-left text-left">{itemForm()}</div>
                        </DrawerContent>
                    </Drawer>

                    <Drawer open={!!itemToEdit} onOpenChange={(open) => !open && setItemToEdit(null)}>
                        <DrawerContent className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem] text-left sm:max-w-xl sm:mx-auto text-left text-left text-left text-left">
                            <div className="p-8 border-b flex-shrink-0 bg-muted/10 text-left text-left text-left text-left">
                                <div className="flex items-center gap-2 mb-2 text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                                    <Edit className="h-4 w-4 text-primary text-left text-left text-left text-left text-left text-left text-left text-left" />
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary text-left text-left text-left text-left text-left text-left text-left text-left">Catalog Management</span>
                                </div>
                                <DrawerTitle className="text-2xl font-black font-headline uppercase tracking-tight text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left"> {itemLabel} Details</DrawerTitle>
                                <DrawerDescription className="text-sm font-medium mt-1 text-left text-left text-left text-left text-left text-left text-left text-left">Update item details and pricing.</DrawerDescription>
                            </div>
                            <div className="flex-grow min-h-0 overflow-hidden text-left text-left text-left text-left text-left">{itemForm(itemToEdit, true)}</div>
                        </DrawerContent>
                    </Drawer>
                </React.Fragment>
            ) : (
                <React.Fragment>
                    <Dialog open={isAddMealOpen} onOpenChange={setIsAddMealOpen}>
                        <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl text-left text-left text-left text-left text-left">
                            <div className="p-8 border-b bg-muted/10 shrink-0 text-left text-left text-left text-left text-left text-left">
                                <DialogHeader className="p-0 text-left text-left text-left text-left text-left">
                                    <div className="flex items-center gap-2 mb-2 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                                        <PlusCircle className="h-4 w-4 text-primary text-left text-left text-left text-left text-left text-left text-left text-left text-left" />
                                        <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em] text-left text-left text-left text-left text-left text-left text-left text-left">Catalog Management</span>
                                    </div>
                                    <DialogTitle className="text-2xl font-black font-headline uppercase tracking-tight text-left text-left text-left text-left text-left text-left text-left text-left"> {addLabel}</DialogTitle>
                                    <DialogDescription className="text-sm font-medium mt-1 text-left text-left text-left text-left text-left text-left text-left text-left">Add a new item to your Kingdom catalog.</DialogDescription>
                                </DialogHeader>
                            </div>
                            <div className="flex-grow min-h-0 overflow-hidden text-left text-left text-left text-left text-left">{itemForm()}</div>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={!!itemToEdit} onOpenChange={(open) => !open && setItemToEdit(null)}>
                        <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl text-left text-left text-left text-left text-left text-left">
                            <div className="p-8 border-b bg-muted/10 shrink-0 text-left text-left text-left text-left text-left text-left">
                                <DialogHeader className="p-0 text-left text-left text-left text-left text-left text-left">
                                    <div className="flex items-center gap-2 mb-2 text-left text-left text-left text-left text-left text-left text-left text-left text-left text-left">
                                        <Edit className="h-4 w-4 text-primary text-left text-left text-left text-left text-left text-left text-left text-left" />
                                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary text-left text-left text-left text-left text-left text-left text-left text-left">Catalog Management</span>
                                    </div>
                                    <DialogTitle className="text-2xl font-black font-headline uppercase tracking-tight text-left text-left text-left text-left text-left text-left text-left text-left"> {itemLabel} Details</DialogTitle>
                                    <DialogDescription className="text-sm font-medium mt-1 text-left text-left text-left text-left text-left text-left text-left text-left">Update item details and pricing.</DialogDescription>
                                </DialogHeader>
                            </div>
                            <div className="flex-grow min-h-0 overflow-hidden text-left text-left text-left text-left text-left">{itemForm(itemToEdit, true)}</div>
                        </DialogContent>
                    </Dialog>
                </React.Fragment>
            )}

            <ProductDetailsDialog 
                item={viewingItem} 
                vendor={vendor} 
                isOpen={!!viewingItem} 
                onOpenChange={(open) => !open && setViewingItem(null)} 
                onAddToCart={addToCart}
                cartItem={viewingItem ? cart[viewingItem.id] : null}
                onUpdateQuantity={updateQuantity}
            />

            <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
                <AlertDialogContent className="rounded-[2rem] p-8 border-none shadow-2xl text-left text-left text-left text-left text-left">
                    <AlertDialogHeader className="text-left text-left text-left text-left text-left text-left">
                        <AlertDialogTitle className="font-black font-headline uppercase tracking-tight text-xl text-left text-left text-left text-left">Remove Offering?</AlertDialogTitle>
                        <AlertDialogDescription className="text-sm font-medium text-left text-left text-left text-left">Delete "{itemToDelete?.name}" from your catalog?</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-3 mt-6 text-left text-left text-left text-left">
                        <AlertDialogCancel className="rounded-xl h-11 font-bold text-left text-left text-left text-left">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteItem} disabled={isDeletingItem} className="bg-destructive hover:bg-destructive/90 rounded-xl h-12 font-bold text-center text-left text-left text-left text-left">
                            {isDeletingItem ? <Loader2 className="mr-2 h-4 w-4 animate-spin text-left text-left text-left text-left text-left" /> : <Trash2 className="mr-2 h-4 w-4 text-left text-left text-left text-left text-left" />}
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {isOwner && (
                <AlertDialog open={isDeleteVendorAlertOpen} onOpenChange={setIsDeleteVendorAlertOpen}>
                    <AlertDialogContent className="rounded-[2rem] p-8 border-none shadow-2xl text-left text-left text-left text-left text-left text-left">
                        <AlertDialogHeader className="text-left text-left text-left text-left text-left text-left text-left">
                            <AlertDialogTitle className="font-black font-headline uppercase tracking-tight text-xl text-left text-left text-left text-left">Remove Storefront?</AlertDialogTitle>
                            <AlertDialogDescription className="text-sm font-medium leading-relaxed text-left text-left text-left text-left">
                                Are you sure you want to permanently delete your storefront and its entire catalog? This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="gap-3 mt-6 text-left text-left text-left text-left">
                            <AlertDialogCancel disabled={isDeletingVendor} className="rounded-xl h-12 font-bold text-left text-left text-left text-left text-left">Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteVendor} disabled={isDeletingVendor} className="bg-destructive hover:bg-destructive/90 rounded-xl h-12 font-bold text-center text-left text-left text-left text-left">
                                {isDeletingVendor ? <Loader2 className="mr-2 h-4 w-4 animate-spin text-left text-left text-left text-left text-left" /> : <Trash2 className="mr-2 h-4 w-4 text-left text-left text-left text-left text-left" />}
                                Confirm Deletion
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}

            {cartCountTotal > 0 && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-full max-w-sm px-6 animate-in slide-in-from-bottom-10 duration-500 text-left text-left text-left text-left text-left">
                    <Link href="/marketplace/checkout" className="block group text-left text-left text-left text-left text-left">
                        <div className="relative overflow-hidden rounded-full bg-[#1c1c21] border-4 border-white/5 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] flex items-center h-16 p-1 transition-all group-hover:scale-[1.02] group-active:scale-95 group-hover:border-primary/20 text-left text-left text-left text-left text-left">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 text-left text-left text-left text-left text-left" />
                            
                            <div className="flex-1 flex items-center gap-4 pl-5 pr-2 relative z-10 text-left text-left text-left text-left text-left">
                                <div className="relative text-left text-left text-left text-left text-left text-left">
                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg border border-white/10 text-left text-left text-left text-left text-left text-left">
                                        <ShoppingBag className="h-5 w-5 text-white/80 text-left text-left text-left text-left text-left text-left" />
                                    </div>
                                    <div className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-primary flex items-center justify-center border-2 border-[#1c1c21] shadow-xl animate-in zoom-in text-center text-left text-left text-left text-left text-left text-left">
                                        <span className="text-[10px] font-black text-white text-center text-left text-left text-left text-left text-left text-left"> {cartCountTotal}</span>
                                    </div>
                                </div>
                                <div className="flex flex-col leading-none min-w-0 text-left text-left text-left text-left text-left text-left">
                                    <span className="text-[10px] font-black uppercase text-primary tracking-[0.2em] text-left text-left text-left text-left text-left text-left">In Package</span>
                                </div>
                            </div>

                            <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)] group-hover:shadow-[0_0_20px_rgba(249,116,22,0.4)] transition-all relative z-10 shrink-0 mr-1 text-left text-left text-left text-left text-left text-left">
                                <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1 text-left text-left text-left text-left text-left text-left" />
                            </div>
                        </div>
                    </Link>
                </div>
            )}
        </div>
    );
}
