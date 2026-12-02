import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import {
  Product,
  ProductImage,
  ProductPayload,
  ProductService,
} from '../../../../services/product.service';

interface Category {
  id: number;
  name: string;
}

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
})
export class ProductFormComponent implements OnInit, OnDestroy {
  isEditMode = false;
  productId: number | null = null;

  loadingProduct = false;
  loadingCategories = false;
  saving = false;
  deletingImageId: number | null = null;

  errorMessage = '';
  successMessage = '';

  categories: Category[] = [];
  existingImages: ProductImage[] = [];
  selectedFiles: File[] = [];
  previewUrls: string[] = [];

  productForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(200)]],
      description: [''],
      price: [null, [Validators.required, Validators.min(0)]],
      old_price: [null, [Validators.min(0)]],
      category_id: [null],
      barcode: [''],
      is_featured: [false],
    });
  }

  ngOnInit(): void {
    this.loadCategories();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.productId = Number(id);

      if (!Number.isInteger(this.productId) || this.productId <= 0) {
        this.errorMessage = 'رقم المنتج غير صحيح.';
        return;
      }

      this.isEditMode = true;
      this.loadProduct(this.productId);
      this.loadProductImages(this.productId);
    }
  }

  ngOnDestroy(): void {
    this.clearPreviewUrls();
  }

  loadCategories(): void {
    this.loadingCategories = true;

    this.productService
      .getCategories()
      .pipe(finalize(() => (this.loadingCategories = false)))
      .subscribe({
        next: (categories) => {
          this.categories = categories;
        },
        error: (error) => {
          console.error('Categories error:', error);
          this.errorMessage = 'تعذر تحميل التصنيفات.';
        },
      });
  }

  loadProduct(id: number): void {
    this.loadingProduct = true;

    this.productService
      .getProductById(id)
      .pipe(finalize(() => (this.loadingProduct = false)))
      .subscribe({
        next: (product: Product) => {
          this.productForm.patchValue({
            name: product.name ?? '',
            description: product.description ?? '',
            price: Number(product.price),
            old_price:
              product.old_price == null ? null : Number(product.old_price),
            category_id:
              product.category_id == null ? null : Number(product.category_id),
            barcode: product.barcode ?? '',
            is_featured: product.is_featured ?? false,
          });
        },
        error: (error) => {
          console.error('Product details error:', error);
          this.errorMessage = 'تعذر تحميل بيانات المنتج.';
        },
      });
  }

  loadProductImages(id: number): void {
    this.productService.getProductImages(id).subscribe({
      next: (response) => {
        this.existingImages = response.images ?? [];
      },
      error: (error) => {
        console.error('Product images error:', error);
        this.errorMessage = 'تعذر تحميل صور المنتج.';
      },
    });
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);

    this.errorMessage = '';

    if (
      this.existingImages.length + this.selectedFiles.length + files.length >
      5
    ) {
      this.errorMessage = 'الحد الأقصى هو 5 صور للمنتج.';
      input.value = '';
      return;
    }

    const invalidFile = files.find((file) => !file.type.startsWith('image/'));

    if (invalidFile) {
      this.errorMessage = 'اختاري ملفات صور فقط.';
      input.value = '';
      return;
    }

    for (const file of files) {
      this.selectedFiles.push(file);
      this.previewUrls.push(URL.createObjectURL(file));
    }

    input.value = '';
  }

  removeSelectedImage(index: number): void {
    const previewUrl = this.previewUrls[index];

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    this.selectedFiles.splice(index, 1);
    this.previewUrls.splice(index, 1);
  }

  deleteExistingImage(image: ProductImage): void {
    if (this.deletingImageId !== null) {
      return;
    }

    this.errorMessage = '';
    this.deletingImageId = image.id;

    this.productService
      .deleteProductImage(image.id)
      .pipe(finalize(() => (this.deletingImageId = null)))
      .subscribe({
        next: (response) => {
          this.existingImages = this.existingImages.filter(
            (item) => item.id !== image.id,
          );

          this.successMessage = response.message || 'تم حذف الصورة بنجاح.';
        },
        error: (error) => {
          console.error('Delete image error:', error);
          this.errorMessage = error?.error?.message || 'تعذر حذف الصورة.';
        },
      });
  }

  saveProduct(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    if (this.existingImages.length + this.selectedFiles.length > 5) {
      this.errorMessage = 'الحد الأقصى هو 5 صور للمنتج.';
      return;
    }

    const value = this.productForm.getRawValue();

    const payload: ProductPayload = {
      name: (value.name ?? '').trim(),
      description: value.description?.trim() || null,
      price: Number(value.price),
      old_price:
        value.old_price == null || value.old_price === ''
          ? null
          : Number(value.old_price),
      category_id:
        value.category_id == null || value.category_id === ''
          ? null
          : Number(value.category_id),
      image_url: null,
      barcode: value.barcode?.trim() || null,
      is_featured: value.is_featured === true,
    };

    this.saving = true;

    const request =
      this.isEditMode && this.productId !== null
        ? this.productService.updateProduct(this.productId, payload)
        : this.productService.createProduct(payload);

    request.subscribe({
      next: (response) => {
        const savedId = this.isEditMode ? this.productId : response.data?.id;

        if (!savedId) {
          this.saving = false;
          this.errorMessage = 'تم حفظ المنتج، لكن تعذر تحديد رقمه لرفع الصور.';
          return;
        }

        this.productId = savedId;

        if (this.selectedFiles.length > 0) {
          this.uploadSelectedImages(savedId);
        } else {
          this.saving = false;
          this.successMessage = response.message || 'تم حفظ المنتج بنجاح.';

          this.router.navigate(['/admin/products']);
        }
      },
      error: (error) => {
        console.error('Save product error:', error);
        this.saving = false;
        this.errorMessage = error?.error?.message || 'تعذر حفظ المنتج.';
      },
    });
  }

  private uploadSelectedImages(productId: number): void {
    this.productService
      .uploadProductImages(productId, this.selectedFiles)
      .subscribe({
        next: (response) => {
          this.saving = false;
          this.successMessage =
            response.message || 'تم حفظ المنتج ورفع الصور بنجاح.';

          this.clearPreviewUrls();
          this.selectedFiles = [];

          this.router.navigate(['/admin/products']);
        },
        error: (error) => {
          console.error('Upload images error:', {
            status: error.status,
            statusText: error.statusText,
            url: error.url,
            message: error.message,
            responseBody: error.error,
          });

          this.saving = false;
          this.errorMessage =
            error.error?.message || `فشل رفع الصور. رمز الخطأ: ${error.status}`;
        },
      });
  }

  private clearPreviewUrls(): void {
    this.previewUrls.forEach((url) => URL.revokeObjectURL(url));
    this.previewUrls = [];
  }

  get canAddMoreImages(): boolean {
    return this.existingImages.length + this.selectedFiles.length < 5;
  }
}
