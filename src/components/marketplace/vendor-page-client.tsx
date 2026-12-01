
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
    PlusCircle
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

const currencyOptions = [
    { value: 'NGN', label: 'Naira (₦)', symbol: '₦' },
    { value: 'USD', label: 'US Dollar ($)', symbol: '$' },
    { value: 'EUR', label: 'Euro (€)', symbol: '€' },
    { value: 'GBP', label: 'British Pound (£)', symbol: '£' },
    { value: 'GHS', label: 'Ghanaian Cedi (₵)', symbol: '₵' },
    { value: 'KES', label: 'Kenyan Shilling (KSh)', symbol: 'KSh' },
];

const vendorCategories = [
    'Local Delivery',
    'Bakery',
    'Restaurant',
    'Healthy Options',
    'Catering',
    'Miscellaneous'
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
    const isMobile = useIsMobile();
    if (!item) return null;

    const symbol = getCurrencySymbol(vendor.currency);

    const header = (
        <div className="p-8 border-b bg-muted/10 shrink-0">
            <div className="flex items-center gap-2 mb-2">
                {vendor.vendorType === 'gift' ? <Gift className="h-4 w-4 text-primary" /> : <Utensils className="h-4 w-4 text-primary" />}
                <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">Kingdom Offering</span>
            </div>
            <DialogHeader className="text-left p-0">
                <DialogTitle className="text-2xl font-black font-headline uppercase tracking-tight">{item.name}</DialogTitle>
                <DialogDescription className="text-sm font-medium mt-1">Full details and provision logistics.</DialogDescription>
            </DialogHeader>
        </div>
    );

    const content = (
        <div className="p-8 space-y-8">
            <div className="relative aspect-video rounded-[2rem] overflow-hidden border-2 shadow-inner bg-muted">
                {item.photoURL ? (
                    <Image src={item.photoURL} alt={item.name} fill className="object-cover" unoptimized />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-16 w-16 text-muted-foreground opacity-10" />
                    </div>
                )}
                <div className="absolute top-4 right-4">
                    <Badge className="bg-primary text-white font-black text-xs px-4 h-10 rounded-full shadow-2xl border-none tracking-widest">
                        {symbol}{item.price.toLocaleString()}
                    </Badge>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="h-6 px-3 rounded-full font-black text-[10px] uppercase tracking-widest bg-primary/10 text-primary border-primary/20">
                        {item.category || 'General'}
                    </Badge>
                    {item.deliveryFee ? (
                        <Badge variant="outline" className="h-6 px-3 rounded-full font-bold text-[9px] uppercase tracking-widest border-muted-foreground/30 text-muted-foreground">
                            + {symbol}{item.deliveryFee.toLocaleString()} Delivery
                        </Badge>
                    ) : (
                        <Badge variant="outline" className="h-6 px-3 rounded-full font-bold text-[9px] uppercase tracking-widest border-green-500/30 text-green-600 bg-green-500/5">
                            Free Pickup/Delivery
                        </Badge>
                    )}
                </div>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-medium">
                    {item.description || "This item is provided by a verified Kingdom partner to support the needs of the Body."}
                </p>
            </div>

            <div className="bg-muted/20 p-6 rounded-[2rem] border-2 border-dashed border-primary/10 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Store className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Provider</p>
                        <p className="font-black text-sm uppercase truncate">{vendor.businessName}</p>
                    </div>
                </div>
                <p className="text-[10px] text-muted-foreground italic font-medium leading-relaxed">
                    All offerings are coordinated directly with the provider. Once you finalize your package, they will be notified to begin preparation.
                </p>
            </div>
        </div>
    );

    const footer = (
        <div className="p-8 border-t bg-muted/5 flex flex-col gap-3 shrink-0">
            {cartItem ? (
                <div className="flex items-center gap-4 bg-primary/10 rounded-2xl p-2 border-2 border-primary/20">
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl text-primary" onClick={() => onUpdateQuantity(item.id, cartItem.quantity, -1)}>
                        <Minus className="h-5 w-5" />
                    </Button>
                    <div className="flex-1 text-center">
                        <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">In Package</p>
                        <p className="text-xl font-black text-primary">{cartItem.quantity}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl text-primary" onClick={() => onUpdateQuantity(item.id, cartItem.quantity, 1)}>
                        <Plus className="h-5 w-5" />
                    </Button>
                </div>
            ) : (
                <Button 
                    onClick={() => onAddToCart(item)}
                    size="lg" 
                    className="w-full h-16 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/30"
                >
                    ADD TO PACKAGE
                </Button>
            )}
            <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full h-12 rounded-2xl font-bold text-center">
                Back to Store
            </Button>
        </div>
    );

    if (isMobile) {
        return (
            <Drawer open={isOpen} onOpenChange={onOpenChange}>
                <DrawerContent className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem]">
                    {header}
                    <ScrollArea className="flex-grow">
                        {content}
                    </ScrollArea>
                    {footer}
                </DrawerContent>
            </Drawer>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl">
                {header}
                <ScrollArea className="flex-1 min-h-0">
                    {content}
                </ScrollArea>
                {footer}
            </DialogContent>
        </Dialog>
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
    const router = useRouter();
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

    useEffect(() => {
        setMounted(true);
    }, []);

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

    if (loading || !mounted) return <div className="flex h-full w-full items-center justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;

    if (!vendor) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center py-32 text-center px-8">
                <div className="h-20 w-20 bg-muted/20 rounded-full flex items-center justify-center mb-6">
                    <Store className="h-10 w-10 text-muted-foreground opacity-20" />
                </div>
                <h2 className="text-2xl font-black font-headline uppercase tracking-tight text-center">Storefront Not Found</h2>
                <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto text-center">This Kingdom partner may have moved their station or closed their doors.</p>
                <Button variant="outline" className="mt-8 rounded-xl h-11 px-8 font-bold mx-auto block" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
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
            title: `${vendor.businessName} | Testify Global`,
            text: `Support the harvest with physical provisions from ${vendor.businessName}. Browse their offerings on Testify Global!`,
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
        <form onSubmit={handleUpdateVendor}>
            <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Store Branding</Label>
                  <ImageUpload 
                      initialImageUrl={vendorUpdatePhotoURL} 
                      onUploadComplete={setVendorUpdatePhotoURL} 
                      storagePath="vendor-branding" 
                      cropAspect={21/9}
                  />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="businessName" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Business Name</Label>
                    <Input id="businessName" name="businessName" defaultValue={vendor.businessName} className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold" required />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Category</Label>
                        <Select name="category" defaultValue={vendor.category || 'Miscellaneous'}>
                            <SelectTrigger className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold">
                                <SelectValue placeholder="Select Category" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-none shadow-2xl">
                                {(isGiftVendor ? giftStoreCategories : vendorCategories).map(c => (
                                    <SelectItem key={c} value={c} className="rounded-xl font-bold">{c}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Base Currency</Label>
                        <Select name="currency" defaultValue={vendor.currency || 'NGN'}>
                            <SelectTrigger className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold">
                                <SelectValue placeholder="Select Currency" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-none shadow-2xl">
                                {currencyOptions.map(opt => (
                                    <SelectItem key={opt.value} value={opt.value} className="rounded-xl font-bold">{opt.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="location" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Store Location</Label>
                    <Input id="location" name="location" defaultValue={vendor.location || ''} placeholder="City, State, Country" className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold" />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">About Your Service</Label>
                    <Textarea id="description" name="description" defaultValue={vendor.description || ''} className="min-h-[100px] rounded-2xl bg-muted/20 border-none shadow-inner text-base" />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="paymentDetails" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                        <CreditCard className="h-3 w-3" /> Payment & Coordinate Info
                    </Label>
                    <Textarea id="paymentDetails" name="paymentDetails" defaultValue={vendor.paymentDetails || ''} placeholder="Bank details or pickup instructions..." className="min-h-[80px] rounded-2xl bg-muted/20 border-none shadow-inner font-bold" required />
                </div>
            </div>
            <div className="p-8 border-t bg-muted/5 flex flex-col sm:flex-row gap-3">
                <Button type="button" variant="outline" onClick={() => setIsEditVendorOpen(false)} className="flex-1 rounded-xl h-12 font-bold">Cancel</Button>
                <Button type="submit" disabled={isUpdatingVendor} className="flex-1 rounded-xl h-12 font-black shadow-lg shadow-primary/20 uppercase tracking-widest text-center">
                    {isUpdatingVendor && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} SAVE STOREFRONT
                </Button>
            </div>
        </form>
    );

    const itemForm = (item?: Meal | null, isEdit = false) => (
        <form onSubmit={isEdit ? handleUpdateItem : handleAddMeal} className="flex flex-col h-full overflow-hidden">
            <ScrollArea className="flex-grow">
                <div className="p-8 space-y-6">
                    <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1"> {itemLabel} Visual</Label>
                    <ImageUpload initialImageUrl={itemPhotoURL} onUploadComplete={setItemPhotoURL} storagePath="marketplace-items" cropAspect={4/3} />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1"> {itemLabel} Name</Label>
                        <Input name="name" defaultValue={item?.name || ''} placeholder={`e.g. ${isGiftVendor ? 'Study Bible' : 'Full Platter'}`} className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Price ({getCurrencySymbol(vendor.currency)})</Label>
                            <Input name="price" type="number" step="0.01" defaultValue={item?.price || ''} placeholder="0.00" className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold" required />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Delivery Fee</Label>
                            <Input name="deliveryFee" type="number" step="0.01" defaultValue={item?.deliveryFee || ''} placeholder="0.00" className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Category</Label>
                        <Select name="category" defaultValue={item?.category || (isGiftVendor ? 'Bibles & Literature' : 'Main Course')}>
                            <SelectTrigger className="h-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold">
                                <SelectValue placeholder="Select Category" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-none shadow-2xl">
                                {(isGiftVendor ? giftStoreCategories : [
                                    'Main Course',
                                    'Sides',
                                    'Drinks',
                                    'Desserts',
                                    'Breakfast',
                                    'Snacks',
                                    'Other'
                                ]).map(cat => (
                                    <SelectItem key={cat} value={cat} className="rounded-xl font-bold">{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Description</Label>
                        <Textarea name="description" defaultValue={item?.description || ''} placeholder="Provide details about this offering..." className="min-h-[100px] rounded-2xl bg-muted/20 border-none shadow-inner text-base" />
                    </div>
                </div>
            </ScrollArea>
            <div className="p-8 border-t bg-muted/5 flex flex-col sm:flex-row gap-3 shrink-0">
                <Button type="button" variant="outline" onClick={() => { setIsAddMealOpen(false); setItemToEdit(null); setItemPhotoURL(''); }} className="flex-1 rounded-xl h-12 font-bold">Cancel</Button>
                <Button type="submit" disabled={isSubmittingMeal || isUpdatingItem} className="flex-1 rounded-xl h-12 font-black shadow-lg uppercase tracking-widest text-center">
                    {(isSubmittingMeal || isUpdatingItem) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isEdit ? 'SAVE CHANGES' : 'ADD TO CATALOG'}
                </Button>
            </div>
        </form>
    );

    const itemSymbol = getCurrencySymbol(vendor.currency);

    return (
        <div className="w-full text-left">
            <div className="space-y-8 pb-32 max-w-4xl mx-auto">
                <div className="px-4 sm:px-0 flex flex-col gap-6 pt-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0 flex-1">
                            <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 h-10 w-10 border bg-background shadow-sm">
                                <ArrowLeft className="h-6 w-6" />
                            </Button>
                            <Avatar className="h-12 w-12 sm:h-14 sm:w-14 border-2 border-primary/20 shadow-xl shrink-0" >
                                <AvatarImage src={vendor.photoURL || undefined} className="object-cover" />
                                <AvatarFallback className="font-black bg-primary/10 text-primary uppercase"> {vendor.businessName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    {isGiftVendor ? <Gift className="h-3.5 w-3.5 text-primary" /> : <Utensils className="h-3.5 w-3.5 text-primary" />}
                                    <span className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">{centerLabel}</span>
                                </div>
                                <h1 className="text-2xl sm:text-4xl font-black font-headline uppercase leading-tight truncate">{vendor.businessName}</h1>
                                {isOwner && (
                                    <div className="flex items-center gap-2 mt-2">
                                        <Button variant="outline" size="icon" onClick={() => setIsEditVendorOpen(true)} className="h-8 w-8 rounded-full border-primary/20 text-primary hover:bg-primary/5 shadow-md bg-background">
                                            <Edit className="h-4 w-4" />
                                            <span className="sr-only">Manage Store</span>
                                        </Button>
                                        <Button variant="outline" size="icon" onClick={() => setIsDeleteVendorAlertOpen(true)} className="h-8 w-8 rounded-full border-destructive/20 text-destructive hover:bg-destructive/5 shadow-md bg-background">
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">Delete Store</span>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Button variant="outline" size="icon" className="h-10 w-10 rounded-full shadow-lg border-primary/20 text-primary/60 hover:text-primary" onClick={handleShare}>
                                <Share2 className="h-4 w-4 shrink-0" />
                            </Button>
                        </div>
                    </div>

                    <div className="relative w-full aspect-[21/9] sm:aspect-[3/1] rounded-[2rem] sm:rounded-[3rem] overflow-hidden shadow-2xl border-4 border-background bg-muted">
                        {vendor.photoURL ? <Image src={vendor.photoURL} alt={vendor.businessName} fill className="object-cover" unoptimized /> : <div className="w-full h-full flex flex-col items-center justify-center bg-primary/5"><Store className="h-16 w-16 text-primary opacity-10" /></div>}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 text-white max-w-[80%]">
                            <div className="flex items-center gap-2 opacity-80 mb-2">
                                <MapPin className="h-3.5 w-3.5 text-primary" />
                                <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest truncate"> {vendor.location || 'Kingdom Network'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground opacity-40" />
                        <Input placeholder={`Search ${itemLabel.toLowerCase()}s...`} value={itemSearchTerm} onChange={e => setItemSearchTerm(e.target.value)} className="h-12 sm:h-14 pl-12 rounded-2xl bg-muted/20 border-none shadow-inner font-bold w-full text-sm sm:text-lg" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4 sm:px-0">
                    {isOwner && !itemSearchTerm && (
                        <Card className="rounded-[2.5rem] border-2 border-dashed border-primary/20 bg-primary/[0.02] flex flex-col items-center justify-center p-8 text-center cursor-pointer hover:bg-primary/[0.05] transition-all min-h-[280px] shadow-sm" onClick={() => setIsAddMealOpen(true)}>
                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4"><Plus className="h-6 w-6 text-primary" /></div>
                            <h3 className="font-black uppercase tracking-widest text-primary text-xs text-center"> {addLabel}</h3>
                        </Card>
                    )}

                    {filteredMeals.map(meal => {
                        const cartItem = cart[meal.id];
                        return (
                            <Card key={meal.id} className="rounded-[2rem] overflow-hidden border-none shadow-md hover:shadow-xl transition-all group bg-card/50 backdrop-blur-sm flex flex-col h-full" onClick={() => setViewingItem(meal)}>
                                <CardContent className="p-0">
                                    <div className="aspect-[4/3] relative bg-muted">
                                        {meal.photoURL ? <Image src={meal.photoURL} alt={meal.name} fill className="object-cover" unoptimized /> : <div className="w-full h-full flex items-center justify-center">{isGiftVendor ? <Package className="h-12 w-12 text-muted-foreground opacity-10" /> : <Utensils className="h-12 w-12 text-muted-foreground opacity-10" />}</div>}
                                        <div className="absolute top-4 right-4 flex flex-col items-end gap-1.5">
                                            <Badge className="bg-primary text-white font-black text-[10px] px-3 h-8 rounded-full shadow-lg border-none tracking-widest"> {itemSymbol}{meal.price.toLocaleString()}</Badge>
                                            {meal.deliveryFee ? <Badge variant="outline" className="bg-background/80 backdrop-blur-md text-muted-foreground font-black text-[7px] px-1.5 h-4 rounded-full border-none tracking-tighter shadow-sm"> + {itemSymbol}{meal.deliveryFee.toLocaleString()} DEL</Badge> : null}
                                        </div>
                                        {cartItem && <div className="absolute bottom-4 left-4 bg-primary text-white font-black text-xs h-8 w-8 rounded-full flex items-center justify-center shadow-xl animate-in zoom-in text-center"> {cartItem.quantity}</div>}
                                    </div>
                                    <div className="p-6 sm:p-8 space-y-4 flex-grow">
                                        <h3 className="text-base sm:text-lg font-black uppercase tracking-tight truncate leading-tight mb-1">{meal.name}</h3>
                                        <p className="text-[10px] sm:text-xs text-muted-foreground line-clamp-2 font-medium italic leading-relaxed">{meal.description || `Verified Kingdom service item.`}</p>
                                    </div>
                                </CardContent>
                                <CardFooter className="p-6 sm:p-8 pt-0 flex gap-2" onClick={(e) => e.stopPropagation()}>
                                    {isOwner && (
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl shrink-0" onClick={() => { setItemPhotoURL(meal.photoURL || ''); setItemToEdit(meal); }}><Edit className="h-4 w-4 text-primary" /></Button>
                                            <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl shrink-0 text-destructive hover:bg-destructive/10" onClick={() => setItemToDelete(meal)}><Trash2 className="mr-2 h-4 w-4" /></Button>
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        {cartItem ? (
                                            <div className="flex items-center gap-1 bg-muted/30 rounded-xl p-1 border">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => updateQuantity(meal.id, cartItem.quantity, -1)}><Minus className="h-3.5 w-3.5"/></Button>
                                                <span className="flex-1 text-center font-black text-[10px] uppercase tracking-tighter">IN PACKAGE</span>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => updateQuantity(meal.id, cartItem.quantity, 1)}><Plus className="h-3.5 w-3.5"/></Button>
                                            </div>
                                        ) : (
                                            <Button onClick={() => addToCart(meal)} className="w-full h-10 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/10 transition-all active:scale-90 text-center">{soulName ? `FOR ${soulName}` : 'ADD TO PACKAGE'}</Button>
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
                    <DrawerContent className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem]">
                        <div className="p-8 border-b flex-shrink-0 bg-muted/10">
                            <DrawerHeader className="text-left flex-shrink-0 p-0">
                                <div className="flex items-center gap-2 mb-2">
                                    <Store className="h-5 w-5 text-primary" />
                                    <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">Storefront Management</span>
                                </div>
                                <DrawerTitle className="text-2xl font-black font-headline uppercase tracking-tight">Manage Store Details</DrawerTitle>
                                <DrawerDescription className="text-sm font-medium mt-1">Update your branding and coordination info.</DrawerDescription>
                            </DrawerHeader>
                        </div>
                        <ScrollArea className="flex-grow">
                            {vendorEditForm}
                        </ScrollArea>
                    </DrawerContent>
                </Drawer>
            )}

            {isMobile ? (
                <React.Fragment>
                    <Drawer open={isAddMealOpen} onOpenChange={setIsAddMealOpen}>
                        <DrawerContent className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem]">
                            <div className="p-8 border-b flex-shrink-0 bg-muted/10">
                                <DrawerHeader className="text-left flex-shrink-0 p-0">
                                    <div className="flex items-center gap-2 mb-2">
                                        <PlusCircle className="h-4 w-4 text-primary" />
                                        <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">Catalog Management</span>
                                    </div>
                                    <DrawerTitle className="text-2xl font-black font-headline uppercase tracking-tight">{addLabel}</DrawerTitle>
                                    <DrawerDescription className="text-sm font-medium mt-1">Add a new item to your Kingdom catalog.</DrawerDescription>
                                </DrawerHeader>
                            </div>
                            <div className="flex-grow min-h-0 overflow-hidden">{itemForm()}</div>
                        </DrawerContent>
                    </Drawer>

                    <Drawer open={!!itemToEdit} onOpenChange={(open) => !open && setItemToEdit(null)}>
                        <DrawerContent className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem]">
                            <div className="p-8 border-b flex-shrink-0 bg-muted/10">
                                <DrawerHeader className="text-left flex-shrink-0 p-0">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Edit className="h-4 w-4 text-primary" />
                                        <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">Catalog Management</span>
                                    </div>
                                    <DrawerTitle className="text-2xl font-black font-headline uppercase tracking-tight">Edit {itemLabel}</DrawerTitle>
                                    <DrawerDescription className="text-sm font-medium mt-1">Update item details and pricing.</DrawerDescription>
                                </DrawerHeader>
                            </div>
                            <div className="flex-grow min-h-0 overflow-hidden">{itemForm(itemToEdit, true)}</div>
                        </DrawerContent>
                    </Drawer>
                </React.Fragment>
            ) : (
                <React.Fragment>
                    <Dialog open={isAddMealOpen} onOpenChange={setIsAddMealOpen}>
                        <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl">
                            <div className="p-8 border-b bg-muted/10 shrink-0">
                                <DialogHeader className="p-0">
                                    <DialogTitle className="text-2xl font-black font-headline uppercase tracking-tight">{addLabel}</DialogTitle>
                                </DialogHeader>
                            </div>
                            <div className="flex-grow overflow-hidden">{itemForm()}</div>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={!!itemToEdit} onOpenChange={(open) => !open && setItemToEdit(null)}>
                        <DialogContent className="sm:max-w-xl max-h-[90dvh] flex flex-col p-0 overflow-hidden rounded-[2rem] border-none shadow-2xl">
                            <div className="p-8 border-b bg-muted/10 shrink-0">
                                <DialogHeader className="p-0">
                                    <DialogTitle className="text-2xl font-black font-headline uppercase tracking-tight">{itemLabel} Details</DialogTitle>
                                </DialogHeader>
                            </div>
                            <div className="flex-grow overflow-hidden">{itemForm(itemToEdit, true)}</div>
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
                <AlertDialogContent className="rounded-[2rem] p-8 border-none shadow-2xl text-left">
                    <AlertDialogHeader className="text-left">
                        <AlertDialogTitle className="font-black font-headline uppercase tracking-tight text-xl text-left">Remove Offering?</AlertDialogTitle>
                        <AlertDialogDescription className="text-sm font-medium text-left">Delete "{itemToDelete?.name}" from your catalog?</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-3 mt-6">
                        <AlertDialogCancel className="rounded-xl h-11 font-bold text-left">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteItem} disabled={isDeletingItem} className="bg-destructive hover:bg-destructive/90 rounded-xl h-12 font-bold text-center">
                            {isDeletingItem ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {isOwner && (
                <AlertDialog open={isDeleteVendorAlertOpen} onOpenChange={setIsDeleteVendorAlertOpen}>
                    <AlertDialogContent className="rounded-[2rem] p-8 border-none shadow-2xl text-left">
                        <AlertDialogHeader>
                            <AlertDialogTitle className="font-black font-headline uppercase tracking-tight text-xl">Remove Storefront?</AlertDialogTitle>
                            <AlertDialogDescription className="text-sm font-medium leading-relaxed">
                                Are you sure you want to permanently delete your storefront and its entire catalog? This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="gap-3 mt-6">
                            <AlertDialogCancel disabled={isDeletingVendor} className="rounded-xl h-12 font-bold">Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteVendor} disabled={isDeletingVendor} className="bg-destructive hover:bg-destructive/90 rounded-xl h-12 font-bold text-center">
                                {isDeletingVendor ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                                Confirm Deletion
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}

            {cartCountTotal > 0 && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-full max-w-sm px-6 animate-in slide-in-from-bottom-10 duration-500">
                    <Link href="/marketplace/checkout" className="block group">
                        <div className="relative overflow-hidden rounded-full bg-[#1c1c21] border-4 border-white/5 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] flex items-center h-16 p-1 transition-all group-hover:scale-[1.02] group-active:scale-95 group-hover:border-primary/20">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            
                            <div className="flex-1 flex items-center gap-4 pl-5 pr-2 relative z-10">
                                <div className="relative">
                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg border border-white/10">
                                        <ShoppingBag className="h-5 w-5 text-white/80" />
                                    </div>
                                    <div className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-primary flex items-center justify-center border-2 border-[#1c1c21] shadow-xl animate-in zoom-in text-center">
                                        <span className="text-[10px] font-black text-white text-center"> {cartCountTotal}</span>
                                    </div>
                                </div>
                                <div className="flex flex-col leading-none min-w-0">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">In Package</span>
                                </div>
                            </div>

                            <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)] group-hover:shadow-[0_0_20px_rgba(249,116,22,0.4)] transition-all relative z-10 shrink-0 mr-1">
                                <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" />
                            </div>
                        </div>
                    </Link>
                </div>
            )}
        </div>
    );
}

```
  </change>
  <change>
    <file>src/components/events/event-card.tsx</file>
    <content><![CDATA[
"use client";

import * as React from "react";
import { format, isSameDay } from "date-fns";
import { 
  CalendarDays, 
  MapPin, 
  Users, 
  Share2, 
  PlayCircle, 
  Loader2, 
  UserCheck, 
  MoreVertical, 
  Trash2, 
  MessagesSquare, 
  Edit,
  Camera,
  PlusCircle,
  X,
  Upload,
  FileUp,
  Video,
  Mic,
  Square,
  Sparkles,
  LogOut
} from "lucide-react";
import type { Event, UserProfile, EventParticipant, Chat, EventGalleryItem } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerDescription,
} from "@/components/ui/drawer";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useCollection, useFirestore, useUser, useDoc, useUserProfile, useStorage } from "@/firebase";
import { 
  collection, 
  serverTimestamp, 
  query, 
  doc, 
  getDoc, 
  runTransaction, 
  arrayUnion, 
  updateDoc, 
  addDoc,
  orderBy,
  arrayRemove
} from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { useState, useRef, useEffect, useMemo } from "react";
import { Badge } from "../ui/badge";
import { useRouter } from "next/navigation";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { cn, safeToDate } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { ScrollArea } from "../ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { FirestorePermissionError } from "@/firebase/errors";
import { errorEmitter } from "@/firebase/error-emitter";
import Image from "next/image";
import { ImageUpload } from "../common/image-upload";
import { Label } from "../ui/label";
import { motion, AnimatePresence } from "framer-motion";

interface EventCardProps {
    event: Event;
    isJoined: boolean;
    userProfile: UserProfile | null;
    onEdit: () => void;
    onDelete: () => void;
}

function LiveParticipantAvatar({ userId, fallbackUrl, fallbackInitials, className }: { userId: string, fallbackUrl?: string, fallbackInitials: string, className?: string }) {
    const firestore = useFirestore();
    const userRef = useMemo(() => userId ? doc(firestore, 'users', userId) : null, [firestore, userId]);
    const { data: profile } = useDoc<UserProfile>(userRef);
    const currentPhotoUrl = profile?.photoURL || fallbackUrl;
    
    return (
        <Dialog>
            <DialogTrigger asChild disabled={!currentPhotoUrl}>
                <Avatar className={cn(className, currentPhotoUrl && "cursor-pointer active:scale-95 transition-transform hover:scale-105")}>
                    <AvatarImage src={currentPhotoUrl} className="object-cover" />
                    <AvatarFallback className="font-bold bg-primary/10 text-primary">{fallbackInitials}</AvatarFallback>
                </Avatar>
            </DialogTrigger>
            {currentPhotoUrl && (
                <DialogContent className="p-0 bg-black/95 border-0 sm:max-w-[95vw] h-dvh rounded-none flex items-center justify-center text-center">
                    <div className="sr-only text-left">
                        <DialogHeader className="text-left text-left">
                            <DialogTitle className="text-left text-left">Profile Photo</DialogTitle>
                            <DialogDescription className="text-left text-left">Full screen view of participant's photo.</DialogDescription>
                        </DialogHeader>
                    </div>
                    <div className="relative h-full w-full flex items-center justify-center p-4 text-center">
                        <div className="relative h-full w-full max-h-[85vh] max-w-[90vw] sm:max-w-[80vw] flex items-center justify-center text-center">
                            <Image src={currentPhotoUrl} alt="Participant" fill className="object-contain shadow-2xl ring-4 ring-white/10" unoptimized />
                        </div>
                    </div>
                </DialogContent>
            )}
        </Dialog>
    );
}

function ParticipantsDialog({ campaign, children }: { campaign: Event; children: React.ReactNode; }) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isLeaving, setIsLeaving] = React.useState(false);
  const isMobile = useIsMobile();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => { setMounted(true); }, []);

  const participantsQuery = React.useMemo(() => {
    if (!isOpen || !firestore || !user) return null;
    return query(collection(firestore, 'events', campaign.id, 'participants'));
  }, [isOpen, firestore, campaign.id, user]);

  const { data: participants, loading } = useCollection<EventParticipant>(participantsQuery);
  
  const organizer = React.useMemo(() => participants?.find(p => p.userId === campaign.organizerId), [participants, campaign.organizerId]);
  const otherParticipants = React.useMemo(() => participants?.filter(p => p.userId !== campaign.organizerId), [participants, campaign.organizerId]);

  const handleLeave = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user || !firestore || campaign.organizerId === user.uid) return;
    setIsLeaving(true);

    const eventRef = doc(firestore, 'events', campaign.id);
    const joinedRef = doc(firestore, `users/${user.uid}/joinedEvents/${campaign.id}`);
    const participantRef = doc(firestore, `events/${campaign.id}/participants/${user.uid}`);

    runTransaction(firestore, async (transaction) => {
        const snap = await transaction.get(eventRef);
        if (!snap.exists()) throw new Error("Event missing");
        
        transaction.update(eventRef, { 
            participantCount: Math.max(0, (snap.data().participantCount || 0) - 1),
            participantIds: arrayRemove(user.uid)
        });
        transaction.delete(joinedRef);
        transaction.delete(participantRef);
    }).then(() => {
      toast({ title: 'Left Gathering' });
      setIsOpen(false);
    }).catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: `TRANSACTION:LEAVE_EVENT:${campaign.id}`,
        operation: 'write',
      }, user);
      errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
      setIsLeaving(false);
    });
  };

  const content = (
    <ScrollArea className={cn("pr-4", isMobile ? "h-full" : "max-h-[60vh]")}>
      {loading ? (
        <div className="space-y-4 text-left"><Skeleton className="h-10 w-full rounded-2xl text-left" /><Skeleton className="h-10 w-full rounded-2xl text-left" /><Skeleton className="h-10 w-full rounded-2xl text-left" /></div>
      ) : participants ? (
         <div className="space-y-6 pb-6 px-1 text-left">
            {organizer && (
                <div className="space-y-3 text-left">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Organizer</h3>
                    <div className="flex items-center gap-3 rounded-2xl p-4 bg-muted/30 border border-dashed hover:bg-muted/40 transition-colors group relative">
                        <LiveParticipantAvatar userId={organizer.userId} fallbackUrl={organizer.photoURL} fallbackInitials={organizer.firstName?.charAt(0)} className="h-10 w-10 border shadow-sm group-hover:scale-105 transition-transform" />
                        <Link href={`/profile/${organizer.userId}`} className='font-bold text-sm sm:text-base hover:underline uppercase tracking-tight' onClick={e => e.stopPropagation()}>{organizer.firstName} {organizer.lastName}</Link>
                        {organizer.userId === user?.uid && <span className="text-[10px] text-muted-foreground ml-auto opacity-60">You</span>}
                    </div>
                </div>
            )}
            {otherParticipants && otherParticipants.length > 0 && (
              <div className="space-y-3 text-left">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Members ({otherParticipants.length})</h3>
                <div className="space-y-3 text-left">
                  {otherParticipants.map(p => (
                    <div key={p.id} className="p-4 border rounded-2xl space-y-3 bg-background shadow-sm text-left">
                      <div className="flex items-center gap-3 group relative text-left">
                        <LiveParticipantAvatar userId={p.userId} fallbackUrl={p.photoURL} fallbackInitials={p.firstName?.charAt(0)} className="h-9 w-9 text-xs border group-hover:scale-105 transition-transform" />
                        <Link href={`/profile/${p.userId}`} className='font-bold text-sm hover:underline uppercase tracking-tight' onClick={e => e.stopPropagation()}>{p.firstName} {p.lastName}</Link>
                        {p.userId === user?.uid && (
                            <div className="ml-auto flex items-center gap-2">
                                <span className="text-[10px] text-muted-foreground opacity-60">You</span>
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-7 px-2 text-[9px] font-black text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg"
                                    onClick={handleLeave}
                                    disabled={isLeaving}
                                >
                                    {isLeaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <LogOut className="h-3 w-3 mr-1" />}
                                    LEAVE
                                </Button>
                            </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {otherParticipants?.length === 0 && participants?.length > 0 && (<p className="text-center text-muted-foreground py-12 text-sm italic px-8">No other believers joined yet.</p>)}
        </div>
      ) : (<div className="text-center py-16 bg-muted/20 rounded-[2rem] border-2 border-dashed mx-1 text-left"><p className="text-sm text-muted-foreground px-10 leading-relaxed font-medium">Join gathering to view directory.</p></div>)}
    </ScrollArea>
  );

  if (mounted && isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>{children}</SheetTrigger>
        <SheetContent side="bottom" className="h-[85dvh] flex flex-col p-0 rounded-t-[2.5rem] text-left text-left"><div className="p-8 border-b flex-shrink-0 bg-muted/10"><SheetHeader className="text-left"><SheetTitle className="text-xl sm:text-2xl font-black font-headline leading-tight">Participants Directory</SheetTitle><SheetDescription className="text-sm font-medium">{campaign.participantCount || 0} mobilized for "{campaign.title}".</SheetDescription></SheetHeader></div><div className="flex-grow min-h-0 pt-6 px-8">{content}</div></SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="rounded-3xl overflow-hidden p-0 max-w-md border-none shadow-2xl text-left flex flex-col max-h-[90dvh]"><div className="p-8 border-b bg-muted/10 shrink-0"><DialogHeader className="text-left"><DialogTitle className="text-xl sm:text-2xl font-black font-headline leading-tight">Participants: {campaign.title}</DialogTitle><DialogDescription className="text-sm font-medium">{campaign.participantCount || 0} believers joined.</DialogDescription></DialogHeader></div><div className="p-8 flex-1 min-h-0">{content}</div></DialogContent>
    </Dialog>
  );
}

function EventEvidenceDialog({ event, isOpen, onOpenChange }: { event: Event, isOpen: boolean, onOpenChange: (open: boolean) => void }) {
    const { user } = useUser();
    const { userProfile } = useUserProfile();
    const firestore = useFirestore();
    const storage = useStorage();
    const { toast } = useToast();
    const isMobile = useIsMobile();

    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [preview, setPreview] = useState<{ url: string, localUrl?: string, type: 'image' | 'video' | 'audio' } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoPreviewRef = useRef<HTMLVideoElement>(null);
    const [isRecorderOpen, setIsRecorderOpen] = useState(false);
    const [recorderMode, setRecorderMode] = useState<'video' | 'audio'>('video');
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    
    const MAX_RECORDING_SECONDS = 120;

    const galleryQuery = React.useMemo(() => {
        if (!isOpen || !firestore || !event.id) return null;
        return query(collection(firestore, 'events', event.id, 'gallery'), orderBy('createdAt', 'desc'));
    }, [isOpen, firestore, event.id]);
    const { data: galleryItems, loading: galleryLoading } = useCollection<EventGalleryItem>(galleryQuery);

    const getSupportedMimeType = (mode: 'video' | 'audio') => {
        if (typeof MediaRecorder === 'undefined') return '';
        const types = mode === 'video' ? ['video/mp4', 'video/webm'] : ['audio/mp4', 'audio/webm'];
        for (const type of types) { if (MediaRecorder.isTypeSupported(type)) return type; }
        return mode === 'video' ? 'video/webm' : 'audio/webm';
    };

    const startRecorder = async (mode: 'video' | 'audio') => {
        setRecorderMode(mode);
        try {
            const constraints = mode === 'video' ? { video: { facingMode: 'user' }, audio: true } : { audio: true };
            const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            setStream(mediaStream);
            setIsRecorderOpen(true);
            if (mode === 'video') setTimeout(() => { if (videoPreviewRef.current) videoPreviewRef.current.srcObject = mediaStream; }, 100);
        } catch (err) { toast({ variant: 'destructive', title: 'check error' }); }
    };

    const closeRecorder = () => {
        if (stream) { stream.getTracks().forEach(track => track.stop()); }
        setStream(null);
        setIsRecording(false);
        setRecordingTime(0);
        setIsRecorderOpen(false);
        if (timerRef.current) clearInterval(timerRef.current);
    };

    const handleUploadProcessedFile = async (file: File | Blob, type: 'video' | 'audio' | 'image') => {
        if (!user || !storage) return;
        setIsUploading(true);
        setUploadProgress(0);
        const localUrl = URL.createObjectURL(file);
        try {
            const originalName = (file as File).name || `ev_${Date.now()}`;
            const fileRef = ref(storage, `events/${user.uid}/${Date.now()}_${originalName}`);
            const metadata = { contentType: file.type || (type === 'audio' ? 'audio/mp4' : 'video/mp4') };
            const uploadTask = uploadBytesResumable(fileRef, file, metadata);
            uploadTask.on('state_changed', 
                (snapshot) => setUploadProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100),
                (error) => { toast({ variant: 'destructive', title: 'check error' }); setIsUploading(false); },
                async () => { const url = await getDownloadURL(uploadTask.snapshot.ref); setPreview({ url, localUrl, type: type as any }); setIsUploading(false); }
            );
        } catch (err) { setIsUploading(false); }
    };

    const startRecording = () => {
        if (!stream) return;
        chunksRef.current = [];
        const recorder = new MediaRecorder(stream, { mimeType: getSupportedMimeType(recorderMode) });
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
        recorder.onstop = async () => {
            const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
            await handleUploadProcessedFile(blob, recorderMode as any);
            setIsRecorderOpen(false);
            if (stream) stream.getTracks().forEach(t => t.stop());
            setStream(null);
            setRecordingTime(0);
        };
        recorder.start();
        setIsRecording(true);
        timerRef.current = setInterval(() => { setRecordingTime(prev => { if (prev >= MAX_RECORDING_SECONDS - 1) { stopRecording(); return MAX_RECORDING_SECONDS; } return prev + 1; }); }, 1000);
    };

    const handleFinalize = async () => {
        if (!user || !userProfile || !preview || !firestore) return;
        setIsUploading(true);
        const itemData = { url: preview.url, mediaType: preview.type, authorId: user.uid, authorName: `${userProfile.firstName} ${userProfile.lastName}`, createdAt: serverTimestamp() };
        addDoc(collection(firestore, 'events', event.id, 'gallery'), itemData).then(() => {
            setPreview(null);
            toast({ title: 'Evidence Saved' });
            onOpenChange(false);
        }).catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
              path: `events/${event.id}/gallery`,
              operation: 'create',
              requestResourceData: itemData
          }, user);
          errorEmitter.emit('permission-error', permissionError);
        }).finally(() => setIsUploading(false));
    };

    const header = (
        <div className="p-8 border-b bg-muted/10 shrink-0 flex items-center justify-between gap-4 text-left">
            <div className="min-w-0"><h2 className="text-2xl font-black font-headline uppercase tracking-tight">Mission Evidence</h2><p className="text-sm font-medium mt-1">Capture gatherings impact.</p></div>
            <Button variant="outline" size="icon" className="rounded-full border bg-background" onClick={() => onOpenChange(false)}><X className="h-6 w-6" /></Button>
        </div>
    );

    const content = (
        <div className="p-8 space-y-8 text-left">
            <div className="space-y-4 p-6 rounded-3xl bg-muted/20 border-2 border-dashed border-primary/20 text-left">
                {!preview ? (
                    <div className="space-y-4 text-left">
                        <div className={cn("border-2 border-dashed rounded-[2rem] p-6 flex flex-col items-center justify-center bg-background cursor-pointer hover:bg-muted/50 transition-all", isUploading && "opacity-50")} onClick={() => fileInputRef.current?.click()}>
                            {isUploading ? <div className="flex flex-col items-center gap-2"><Loader2 className="h-8 w-8 animate-spin text-primary" /><span className="text-[10px] font-black">{Math.round(uploadProgress)}%</span></div> : <div className="flex flex-col items-center"><Camera className="h-10 w-10 text-primary mb-3" /><span className="text-[10px] font-black uppercase text-center">Tap to Upload Photo</span></div>}
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-left"><Button variant="outline" onClick={() => startRecorder('video')} className="h-12 rounded-xl font-black uppercase text-[9px]"><Video className="mr-2 h-4 w-4" />VIDEO</Button><Button variant="outline" onClick={() => startRecorder('audio')} className="h-12 rounded-xl font-black uppercase text-[9px]"><Mic className="mr-2 h-4 w-4" />AUDIO</Button></div>
                    </div>
                ) : (
                    <div className="relative aspect-video rounded-[2rem] overflow-hidden border-2 shadow-inner">
                        {preview.type === 'image' ? <Image src={preview.url} alt="Ev" fill className="object-cover" unoptimized /> : preview.type === 'video' ? <video src={preview.url} className="w-full h-full object-cover" controls /> : <div className="p-8 bg-muted flex items-center justify-center h-full"><audio src={preview.url} controls /></div>}
                        <Button variant="destructive" size="icon" className="absolute top-2 right-2 rounded-full" onClick={() => setPreview(null)}><X className="h-4 w-4" /></Button>
                    </div>
                )}
                <Button onClick={handleFinalize} disabled={!preview || isUploading} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl">{isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="mr-2 h-5 w-5" />}SAVE TO GALLERY</Button>
            </div>
            <div className="space-y-4 text-left"><div className="flex items-center gap-2 px-1"><Users className="h-4 w-4 text-primary" /><h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">EVENT GALLERY</h3></div><div className="grid grid-cols-2 sm:grid-cols-3 gap-4">{galleryLoading ? [...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-square rounded-2xl" />) : galleryItems?.map(item => (<Dialog key={item.id}>
                <DialogTrigger asChild>
                    <div className="relative aspect-square rounded-2xl overflow-hidden border shadow-sm group cursor-pointer">
                        <Image src={item.url} alt="Proof" fill className="object-cover transition-transform group-hover:scale-110" unoptimized />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end"><p className="text-[8px] font-black text-white uppercase truncate">By {item.authorName}</p></div>
                    </div>
                </DialogTrigger>
                <DialogContent className="p-0 bg-black/95 border-none sm:max-w-[95vw] h-dvh rounded-none flex items-center justify-center text-center">
                    <div className="sr-only">
                        <DialogHeader>
                            <DialogTitle>Event Evidence</DialogTitle>
                            <DialogDescription>Full screen view of gathering photo.</DialogDescription>
                        </DialogHeader>
                    </div>
                    <div className="relative h-full w-full flex items-center justify-center p-4">
                        <div className="relative h-full w-full max-h-[85vh] max-w-[90vw] sm:max-w-[80vw] flex items-center justify-center">
                            <Image src={item.url} alt="Full view" fill className="object-contain" unoptimized />
                        </div>
                    </div>
                </DialogContent>
            </Dialog>))}</div></div>
            <input type="file" ref={fileInputRef} className="hidden" onChange={e => { const f = e.target.files?.[0]; if(f) handleUploadProcessedFile(f, f.type.startsWith('image/') ? 'image' : f.type.startsWith('video/') ? 'video' : 'audio'); }} />
        </div>
    );

    if (isMobile) return <Sheet open={isOpen} onOpenChange={onOpenChange}><SheetContent side="bottom" className="h-[95dvh] flex flex-col p-0 rounded-t-[2.5rem] text-left">{header}<ScrollArea className="flex-grow">{content}</ScrollArea></SheetContent></Sheet>;
    return <Dialog open={isOpen} onOpenChange={onOpenChange}><DialogContent className="sm:max-w-2xl max-h-[90dvh] flex flex-col p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl text-left">{header}<ScrollArea className="flex-1 min-h-0">{content}</ScrollArea><Dialog open={isRecorderOpen} onOpenChange={setIsRecorderOpen}><DialogContent className="sm:max-w-xl bg-black border-none rounded-[2rem] p-0 overflow-hidden"><div className="p-8 border-b border-white/10 bg-zinc-900 flex justify-between items-center"><h3 className="text-xl font-black uppercase text-white">Capture Proof</h3><Button variant="ghost" size="icon" className="rounded-full text-white" onClick={() => setIsRecorderOpen(false)}><X className="h-6 w-6" /></Button></div>{recorderMode === 'video' ? (<div className="relative aspect-video w-full"><video ref={videoPreviewRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" /><div className="absolute inset-0 flex flex-col justify-between p-8"><Badge className="w-fit bg-red-600 border-none font-black">{Math.floor(recordingTime/60)}:{(recordingTime%60).toString().padStart(2,'0')}</Badge><div className="flex justify-center">{!isRecording ? <Button onClick={startRecording} size="lg" className="h-16 w-16 rounded-full bg-red-600 ring-4 ring-white/20"><div className="h-6 w-6 rounded-full bg-white"/></Button> : <Button onClick={stopRecording} size="lg" className="h-16 w-16 rounded-full bg-white text-red-600"><Square className="h-6 w-6 fill-current"/></Button>}</div></div></div>) : (<div className="p-20 flex flex-col items-center gap-6"><Mic className={cn("h-16 w-16 text-primary", isRecording && "animate-pulse")} /><span className="text-2xl font-black text-white">{Math.floor(recordingTime/60)}:{(recordingTime%60).toString().padStart(2,'0')}</span>{!isRecording ? <Button onClick={startRecording} className="h-14 px-10 rounded-xl font-black uppercase">START</Button> : <Button onClick={stopRecording} variant="destructive" className="h-14 px-10 rounded-xl font-black uppercase">STOP</Button>}</div>)}</DialogContent></Dialog></DialogContent></Dialog>;
}

function LiveAuthor({ userId, fallbackInitials }: { userId: string, fallbackInitials: string }) {
    const firestore = useFirestore();
    const userDocRef = React.useMemo(() => userId ? doc(firestore, 'users', userId) : null, [firestore, userId]);
    const { data: profile } = useDoc<UserProfile>(userDocRef);
    
    return (
      <Avatar className="h-6 w-6 border shadow-sm text-left">
        <AvatarImage src={profile?.photoURL} className="object-cover text-left" />
        <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary text-center flex items-center justify-center w-full h-full text-left">{fallbackInitials || 'U'}</AvatarFallback>
      </Avatar>
    );
}

export function EventCard({ event, isJoined, userProfile, onEdit, onDelete }: EventCardProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [isJoining, setIsJoining] = React.useState(false);
  const [isChatLoading, setIsChatLoading] = React.useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = React.useState(false);

  const isOwner = user?.uid === event.organizerId;
  const startDate = safeToDate(event.startDate);
  const endDate = safeToDate(event.endDate);

  const dateStr = React.useMemo(() => {
    if (!startDate || !endDate) return "Date not set";
    if (isSameDay(startDate, endDate)) return format(startDate, "PPP");
    return `${format(startDate, "MMM d")} - ${format(endDate, "MMM d, yyyy")}`;
  }, [startDate, endDate]);

  const handleJoin = () => {
    if (!user || !firestore || !userProfile) return;
    setIsJoining(true);

    const eventRef = doc(firestore, 'events', event.id);
    const joinedRef = doc(firestore, `users/${user.uid}/joinedEvents/${event.id}`);
    const participantRef = doc(firestore, `events/${event.id}/participants/${user.uid}`);

    runTransaction(firestore, async (transaction) => {
        const snap = await transaction.get(eventRef);
        if (!snap.exists()) throw new Error("Event missing");
        
        const eData = snap.data() as Event;

        transaction.update(eventRef, { 
            participantCount: (snap.data().participantCount || 0) + 1,
            participantIds: arrayUnion(user.uid)
        });
        transaction.set(joinedRef, { eventId: event.id, joinedAt: serverTimestamp() });
        transaction.set(participantRef, {
            userId: user.uid,
            firstName: userProfile.firstName,
            lastName: userProfile.lastName,
            photoURL: userProfile.photoURL || null,
            joinedAt: serverTimestamp()
        });

        // Sync with Group Chat if active
        if (eData.hasGroupChat) {
            const chatRef = doc(firestore, 'chats', event.id);
            transaction.update(chatRef, {
                participantIds: arrayUnion(user.uid),
                [`participantInfo.${user.uid}`]: {
                    firstName: userProfile.firstName,
                    lastName: userProfile.lastName,
                    photoURL: userProfile.photoURL || '',
                    email: userProfile.email || ''
                }
            });
        }
    }).then(() => {
      toast({ title: 'Joined Event', description: 'See you there!' });
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: `TRANSACTION:JOIN_EVENT:${event.id}`,
          operation: 'write',
        }, user);
        errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
      setIsJoining(false);
    });
  };

  const handleOpenGroupChat = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user || !firestore || !userProfile) return;
    
    if (event.hasGroupChat) {
        setIsChatLoading(true);
        const chatRef = doc(firestore, 'chats', event.id);
        try {
            const chatDoc = await getDoc(chatRef);
            if (chatDoc.exists()) {
                const chatData = chatDoc.data() as Chat;
                if (!chatData.participantIds.includes(user.uid)) {
                    await updateDoc(chatRef, {
                        participantIds: arrayUnion(user.uid),
                        [`participantInfo.${user.uid}`]: {
                            firstName: userProfile.firstName || '',
                            lastName: userProfile.lastName || '',
                            photoURL: userProfile.photoURL || '',
                        }
                    });
                }
            }
            router.push(`/chats/${event.id}`);
        } catch (e) {
            console.error("Failed to join event chat:", e);
            errorEmitter.emit('permission-error', new FirestorePermissionError({ path: chatRef.path, operation: 'update' }, user));
        } finally {
            setIsChatLoading(false);
        }
    } else if (isOwner) {
        router.push(`/chats/${event.id}`);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/events`;
    const shareData = {
        title: event.title,
        text: `Join the '${event.title}' gathering on Testify!`,
        url: shareUrl,
    };

    try {
      if (navigator && navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${event.title}: ${shareUrl}`);
        toast({ title: 'Link Copied' });
      }
    } catch (e) {}
  };

  return (
    <>
      <Card className="rounded-none sm:rounded-[3rem] overflow-hidden border-x-0 sm:border-x border-y sm:border-y-0 shadow-none sm:shadow-lg bg-card/50 backdrop-blur-sm group hover:shadow-xl transition-all h-full flex flex-col border-b-8 border-b-primary/10 text-left">
        {event.photoURL && (
            <div className="relative aspect-[21/9] sm:aspect-[3/1] bg-muted overflow-hidden text-left">
                <Image src={event.photoURL} alt={event.title} fill className="object-cover transition-transform duration-700 group-hover:scale-105 text-left" unoptimized />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent text-left" />
            </div>
        )}
        <CardHeader className="p-6 sm:p-10 pb-4 text-left">
            <div className="flex justify-between items-start text-left">
            <Badge className="h-6 text-[9px] sm:text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary border-primary/20 text-left">
                {event.category}
            </Badge>
            <div className="flex items-center gap-2 text-left">
                {isOwner && (
                    <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full text-left">
                            <MoreVertical className="h-4 w-4 text-left" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl text-left">
                        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-left">Manage Gathering</DropdownMenuLabel>
                        <DropdownMenuSeparator className="text-left" />
                        <DropdownMenuItem onClick={onEdit} className="rounded-lg text-left">
                            <Edit className="mr-2 h-4 w-4 text-primary text-left" /> Edit Event
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="text-left" />
                        <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10 rounded-lg text-left" onClick={onDelete}>
                            <Trash2 className="mr-2 h-4 w-4 text-left" /> Cancel Event
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
            </div>
            <CardTitle className="text-2xl sm:text-4xl font-black font-headline uppercase mt-4 leading-tight break-words [overflow-wrap:anywhere] text-left">{event.title}</CardTitle>
            <CardDescription className="flex items-center gap-3 mt-3 text-left">
            <LiveAuthor userId={event.organizerId} fallbackInitials={event.organizerName.charAt(0)} />
            <span className="text-[11px] sm:text-xs font-bold text-muted-foreground uppercase tracking-widest truncate text-left">Host: {event.organizerName}</span>
            </CardDescription>
        </CardHeader>
        
        <CardContent className="p-6 sm:p-10 pt-0 space-y-8 flex-grow text-left">
            <p className="text-sm sm:text-lg text-muted-foreground whitespace-pre-wrap leading-relaxed font-medium italic border-l-4 border-primary/20 pl-6 py-2 bg-primary/5 rounded-r-[1.5rem] text-left">
            &ldquo;{event.description}&rdquo;
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 text-left">
            <div className="flex items-center gap-4 text-muted-foreground bg-muted/20 p-5 sm:p-6 rounded-[2rem] border border-dashed min-h-[6rem] text-left text-left">
                <CalendarDays className="h-6 w-6 text-primary shrink-0 text-left" />
                <div className="min-w-0 text-left">
                    <p className="text-sm sm:text-base font-bold leading-tight text-left">{dateStr}</p>
                    <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest opacity-60 mt-1 text-left">{event.startTime} - {event.endTime}</p>
                </div>
            </div>
            <div className="flex items-center gap-4 text-muted-foreground bg-muted/20 p-5 sm:p-6 rounded-[2rem] border border-dashed min-h-[6rem] text-left text-left">
                <MapPin className="h-6 w-6 text-primary shrink-0 text-left" />
                <div className="min-w-0 text-left">
                    <p className="text-sm sm:text-base font-bold truncate leading-tight uppercase tracking-tight text-left">{event.location}</p>
                    <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest opacity-60 mt-1 text-left">BOTH PHYSICAL AND VIRTUAL</p>
                </div>
            </div>
            </div>
        </CardContent>

        <CardFooter className="p-6 sm:p-10 bg-muted/10 border-t flex flex-col sm:flex-row items-center justify-between gap-6 mt-auto text-left">
            <ParticipantsDialog campaign={event}>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors cursor-pointer text-left">
                <Users className="h-5 w-5 text-primary text-left" />
                {event.participantCount || 0} {event.participantCount === 1 ? 'MEMBER' : 'MEMBERS'}
                </div>
            </ParticipantsDialog>
            
            <div className="flex gap-3 w-full sm:w-auto text-left">
            <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl shadow-md bg-background border-primary/20 text-primary/60 hover:text-primary text-left" onClick={handleShare}>
                <Share2 className="h-5 w-5 text-left" />
            </Button>
            
            <Button 
                variant="outline" 
                size="icon" 
                className="h-12 w-12 rounded-2xl shadow-md bg-background border-primary/20 text-primary/60 hover:text-primary text-left" 
                onClick={(e) => { e.stopPropagation(); setIsGalleryOpen(true); }}
            >
                <Camera className="h-5 w-5 text-left" />
            </Button>

            {(isJoined || isOwner) && event.hasGroupChat && (
                <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl shadow-md bg-background border-primary/20 text-primary text-left" onClick={handleOpenGroupChat} disabled={isChatLoading}>
                    {isChatLoading ? <Loader2 className="h-5 w-5 animate-spin text-left" /> : <MessagesSquare className="h-5 w-5 text-left" />}
                </Button>
            )}

            {event.streamUrl && (
                <Button variant="outline" className="rounded-2xl h-12 px-6 font-black uppercase tracking-widest border-primary/20 text-primary hover:bg-primary/5 shadow-md flex-1 sm:flex-none text-left" asChild>
                <a href={event.streamUrl} target="_blank" rel="noopener noreferrer" className="text-left">
                    <PlayCircle className="mr-2 h-5 w-5 text-left" /> LIVE STREAM
                </a>
                </Button>
            )}
            
            {isJoined ? (
                <Badge variant="secondary" className="h-12 px-6 rounded-2xl flex items-center gap-2 font-black tracking-[0.1em] bg-primary/10 text-primary border-primary/30 flex-1 sm:flex-none text-[10px] sm:text-xs text-left">
                <UserCheck className="h-5 w-5 text-left" /> I'M ATTENDING
                </Badge>
            ) : (
                <Button onClick={handleJoin} disabled={isJoining || event.status !== 'active'} className="h-12 px-8 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95 flex-1 sm:flex-none text-center">
                {isJoining ? <Loader2 className="h-5 w-5 animate-spin text-left" /> : "JOIN GATHERING"}
                </Button>
            )}
            </div>
        </CardFooter>
      </Card>

      <EventEvidenceDialog 
        event={event}
        isOpen={isGalleryOpen}
        onOpenChange={setIsGalleryOpen}
      />
    </>
  );
}
