
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';
import { Subscription } from 'rxjs';

import {
  Product,
  ProductImage,
  ProductService
} from '../../../../services/product.service';

type ProductFilter = 'all' | 'featured' | 'inactive';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: Product[] = [];

  loading = true;
  errorMessage = '';
  deletingProductId: number | null = null;

  filter: ProductFilter = 'all';

  productImages: { [productId: number]: ProductImage[] } = {};
  currentImageIndex: { [productId: number]: number } = {};

  private routeSubscription?: Subscription;

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.routeSubscription = this.route.queryParamMap.subscribe(params => {
      const value = params.get('filter');

      if (value === 'featured' || value === 'inactive') {
        this.filter = value;
      } else {
        this.filter = 'all';
      }
    });

    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }

  // المنتجات التي ستظهر حسب الفلتر المختار
  get filteredProducts(): Product[] {
    if (this.filter === 'featured') {
      return this.products.filter(product => product.is_featured === true);
    }

    if (this.filter === 'inactive') {
      return this.products.filter(product => product.is_active === false);
    }

    return this.products;
  }

  // عنوان الصفحة حسب الفلتر
  get pageTitle(): string {
    switch (this.filter) {
      case 'featured':
        return 'المنتجات المميزة';
      case 'inactive':
        return 'المنتجات المخفية';
      default:
        return 'إدارة المنتجات';
    }
  }

  get pageDescription(): string {
    switch (this.filter) {
      case 'featured':
        return 'عرض المنتجات التي تم تحديدها كمنتجات مميزة.';
      case 'inactive':
        return 'عرض المنتجات المخفية من المتجر.';
      default:
        return 'كل منتجات آدم هوم في مكان واحد، مع إمكانية التعديل والحذف.';
    }
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getAdminProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;

        for (const product of products) {
          this.loadProductImages(product.id);
        }
      },
      error: (error) => {
        console.error('Admin products error:', error);
        this.errorMessage =
          error?.error?.message || 'تعذر تحميل المنتجات من الخادم.';
        this.loading = false;
      }
    });
  }

  loadProductImages(productId: number): void {
    this.productService.getProductImages(productId).subscribe({
      next: (response) => {
        this.productImages[productId] = response.images || [];
        this.currentImageIndex[productId] = 0;
      },
      error: (error) => {
        console.error('Product images error:', error);
        this.productImages[productId] = [];
        this.currentImageIndex[productId] = 0;
      }
    });
  }

  getProductImage(product: Product): string | null {
    const images = this.productImages[product.id] || [];
    const index = this.currentImageIndex[product.id] || 0;

    if (images.length > 0) {
      return images[index]?.image_url || product.image_url || null;
    }

    return product.image_url || null;
  }

  nextImage(productId: number): void {
    const images = this.productImages[productId] || [];

    if (images.length <= 1) {
      return;
    }

    const current = this.currentImageIndex[productId] || 0;
    this.currentImageIndex[productId] = (current + 1) % images.length;
  }

  previousImage(productId: number): void {
    const images = this.productImages[productId] || [];

    if (images.length <= 1) {
      return;
    }

    const current = this.currentImageIndex[productId] || 0;
    this.currentImageIndex[productId] =
      (current - 1 + images.length) % images.length;
  }

  trackById(index: number, product: Product): number {
    return product.id;
  }

  deleteProduct(product: Product): void {
    const confirmed = window.confirm(
      `هل أنتِ متأكدة من حذف المنتج "${product.name}"؟`
    );

    if (!confirmed || this.deletingProductId !== null) {
      return;
    }

    this.deletingProductId = product.id;
    this.errorMessage = '';

    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.products = this.products.filter(
          item => item.id !== product.id
        );

        delete this.productImages[product.id];
        delete this.currentImageIndex[product.id];

        this.deletingProductId = null;
      },
      error: (error) => {
        console.error('Delete product error:', error);

        this.errorMessage =
          error?.error?.message ||
          'تعذر حذف المنتج. حاول مرة أخرى.';

        this.deletingProductId = null;
      }
    });
  }
}
