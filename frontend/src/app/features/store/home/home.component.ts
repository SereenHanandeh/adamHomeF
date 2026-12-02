import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';

@Component({selector:'app-home', standalone:true, imports:[CommonModule, RouterLink], templateUrl:'./home.component.html', styleUrl:'./home.component.scss'})
export class HomeComponent implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  productImages: Record<number, string[]> = {};
  imageIndexes: Record<number, number> = {};
  searchTerm = '';
  selectedCategoryId: number | string | null = null;
  loading = true;
  errorMessage = '';
  categoriesError = '';
  sort = 'new';
  filter = 'all';
  filters = [{value:'all',label:'الكل'},{value:'featured',label:'مميز'},{value:'sale',label:'عروض'}];
  maxPrice = 1;
  currentBudget = 1;
  pickerApplied = false;
  selectedProduct: any = null;
modalImageIndex: number = 0;
  constructor(private productService: ProductService) {}
  ngOnInit(): void { this.loadProducts(); this.loadCategories(); }
  loadProducts(): void {
    if (this.loading && this.products.length) return;
    this.loading = true; this.errorMessage = '';
    this.productService.getProducts().pipe(switchMap(products => {
      this.products = products;
      return products.length ? forkJoin(products.map(p => this.productService.getProductImages(p.id).pipe(
        map(r => ({id:p.id, urls:this.unique([p.image_url,...(r.images || []).map(i=>i.image_url)])})),
        catchError(err => { console.error('Product images',p.id,err); return of({id:p.id,urls:this.unique([p.image_url])}); })
      ))) : of([]);
    })).subscribe({next: rows => {
      this.productImages = {}; this.imageIndexes = {};
      rows.forEach(r => this.productImages[r.id] = r.urls);
      this.maxPrice = Math.max(1,...this.products.map(p=>Math.ceil(Number(p.price)||0)));
      this.currentBudget = this.maxPrice; this.pickerApplied = false; this.loading = false;
    },error: err => {console.error(err);this.errorMessage='تعذر تحميل المنتجات.';this.loading=false;}});
  }
  loadCategories(): void { this.productService.getCategories().subscribe({next: c=>this.categories=c,error: e=>{console.error(e);this.categoriesError='تعذر تحميل الأقسام.';}}); }
  private unique(values: unknown[]): string[] { return [...new Set(values.filter((v): v is string => typeof v==='string' && !!v.trim()).map(v=>v.trim()))]; }
  getImages(p:any): string[] { return this.productImages[p.id] ?? this.unique([p.image_url,p.imageUrl]); }
  getImage(p:any): string { return this.getImages(p)[this.imageIndexes[p.id] || 0] || ''; }
  changeImage(p:any, delta:number): void { const n=this.getImages(p).length; if(n>1) this.imageIndexes[p.id]=((this.imageIndexes[p.id]||0)+delta+n)%n; }
  get heroProducts(): any[] { return this.products.filter(p=>this.getImages(p).length).slice(0,3); }
  isSelected(id:number|string): boolean { return this.selectedCategoryId!==null && String(id)===String(this.selectedCategoryId); }
  selectCategory(id:number|string|null, scroll=false): void { this.selectedCategoryId=id; this.searchTerm='';this.pickerApplied=false; if(scroll && typeof document!=='undefined') document.getElementById('products')?.scrollIntoView({behavior:'smooth'}); }
  get selectedCategoryName(): string { return this.selectedCategoryId===null ? 'جميع المنتجات' : this.categories.find(c=>this.isSelected(c.id))?.name || 'المنتجات'; }
  onSearch(e:Event): void { this.searchTerm=(e.target as HTMLInputElement).value; this.selectedCategoryId=null;this.pickerApplied=false; }
  onSort(e:Event): void { this.sort=(e.target as HTMLSelectElement).value; }
  discount(p:any): number { const old=Number(p.old_price),price=Number(p.price); return old>price && old>0 ? Math.round((1-price/old)*100):0; }
  setFilter(f:string): void {this.filter=f;}
  onBudget(e:Event): void {this.currentBudget=Number((e.target as HTMLInputElement).value);}
  resetPicker(): void {this.filter='all';this.currentBudget=this.maxPrice;this.pickerApplied=false;}
  get picks(): any[] {return this.products.filter(p=>Number(p.price)<=this.currentBudget && (this.filter==='all'||(this.filter==='featured'&&p.is_featured)||(this.filter==='sale'&&this.discount(p)>0)));}
  applyPicker(): void {this.selectedCategoryId=null;this.searchTerm='';this.pickerApplied=true;}
  clearFilters(): void {this.selectCategory(null);this.resetPicker();this.sort='new';}
  get filteredProducts(): any[] { const term=this.searchTerm.trim().toLowerCase();const list=(this.pickerApplied?this.picks:this.products).filter(p=>(this.selectedCategoryId===null||this.isSelected(p.category_id))&&(!term||`${p.name??''} ${p.description??''}`.toLowerCase().includes(term)));return this.sort==='low'?list.sort((a,b)=>Number(a.price)-Number(b.price)):this.sort==='high'?list.sort((a,b)=>Number(b.price)-Number(a.price)):list; }
  trackById(index:number,item:any): number|string {return item.id??index;}
  // فتح تفاصيل المنتج
openProductDetails(product: any): void {
  this.selectedProduct = product;
  this.modalImageIndex = this.imageIndexes[product.id] || 0;
}

// إغلاق تفاصيل المنتج
closeProductDetails(): void {
  this.selectedProduct = null;
  this.modalImageIndex = 0;
}

// جلب صور المنتج المحدد
get modalImages(): string[] {
  return this.selectedProduct
    ? this.getImages(this.selectedProduct)
    : [];
}

// الصورة الحالية داخل النافذة
get modalImage(): string {
  return this.modalImages[this.modalImageIndex] || '';
}

// التنقل بين الصور
changeModalImage(direction: number): void {
  const length = this.modalImages.length;

  if (length <= 1) return;

  this.modalImageIndex =
    (this.modalImageIndex + direction + length) % length;
}

// اختيار صورة مصغرة
selectModalImage(index: number): void {
  this.modalImageIndex = index;
}
}
