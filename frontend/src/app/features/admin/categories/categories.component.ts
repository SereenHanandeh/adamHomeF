
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Category,
  CategoryPayload,
  CategoryService
} from '../../../services/category.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.scss'
})
export class CategoriesComponent implements OnInit {
  categories: Category[] = [];

  loading = true;
  saving = false;
  deletingId: number | null = null;
  errorMessage = '';
  successMessage = '';
  selectedImageFile: File | null = null;
imagePreviewUrl = '';

  showForm = false;
  editingId: number | null = null;

  form: CategoryPayload = this.emptyForm();

  constructor(private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  private emptyForm(): CategoryPayload {
    return {
      name: '',
      description: '',
      image_url: '',
      sort_order: 0,
      is_active: true
    };
  }

  loadCategories(): void {
    this.loading = true;
    this.errorMessage = '';

    this.categoryService.getAdminCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.loading = false;
      },
      error: (error) => {
        console.error('Load categories error:', error);
        this.errorMessage =
          error?.error?.message || 'تعذر تحميل التصنيفات.';
        this.loading = false;
      }
    });
  }

  openAddForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.selectedImageFile = null;
this.imagePreviewUrl = '';
  }

  openEditForm(category: Category): void {
    this.editingId = category.id;

    this.form = {
      name: category.name,
      description: category.description || '',
      image_url: category.image_url || '',
      sort_order: category.sort_order ?? 0,
      is_active: category.is_active
    };

    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.selectedImageFile = null;
this.imagePreviewUrl = category.image_url || '';
  }

  closeForm(): void {
    if (this.saving) {
      return;
    }

    this.showForm = false;
    this.editingId = null;
    this.form = this.emptyForm();
    this.selectedImageFile = null;
this.imagePreviewUrl = '';
  }

 saveCategory(): void {
  const name = this.form.name.trim();

  if (!name) {
    this.errorMessage = 'يرجى إدخال اسم التصنيف.';
    return;
  }

  this.saving = true;
  this.errorMessage = '';
  this.successMessage = '';

  // إذا اختارت المستخدمة صورة من الجهاز، ارفعيها أولًا
  if (this.selectedImageFile) {
    this.categoryService
      .uploadCategoryImage(this.selectedImageFile)
      .subscribe({
        next: response => {
          this.persistCategory(response.data.image_url);
        },
        error: error => {
          console.error('Upload category image error:', error);
          this.errorMessage =
            error?.error?.message || 'تعذر رفع صورة التصنيف.';
          this.saving = false;
        },
      });

    return;
  }

  // إذا لم يتم اختيار ملف، استخدمي الرابط المكتوب أو الصورة الحالية
  this.persistCategory(this.form.image_url?.trim() || null);
}

private persistCategory(imageUrl: string | null): void {
  const payload: CategoryPayload = {
    name: this.form.name.trim(),
    description: this.form.description?.trim() || null,
    image_url: imageUrl,
    sort_order: Number(this.form.sort_order) || 0,
    is_active: this.form.is_active !== false,
  };

  const editingId = this.editingId;

  const request =
    editingId !== null
      ? this.categoryService.updateCategory(editingId, payload)
      : this.categoryService.createCategory(payload);

  request.subscribe({
    next: response => {
      this.saving = false;
      this.showForm = false;
      this.successMessage =
        response.message ||
        (editingId !== null
          ? 'تم تعديل التصنيف بنجاح.'
          : 'تمت إضافة التصنيف بنجاح.');

      this.editingId = null;
      this.form = this.emptyForm();
      this.selectedImageFile = null;
      this.imagePreviewUrl = '';

      this.loadCategories();
    },
    error: error => {
      console.error('Save category error:', error);
      this.errorMessage =
        error?.error?.message || 'تعذر حفظ التصنيف.';
      this.saving = false;
    },
  });
}

  deleteCategory(category: Category): void {
    const confirmed = window.confirm(
      `هل تريدين إخفاء التصنيف "${category.name}" من المتجر؟`
    );

    if (!confirmed || this.deletingId !== null) {
      return;
    }

    this.deletingId = category.id;
    this.errorMessage = '';
    this.successMessage = '';

    this.categoryService.deleteCategory(category.id).subscribe({
      next: (response) => {
        this.deletingId = null;
        this.successMessage = response.message || 'تم إخفاء التصنيف.';
        this.loadCategories();
      },
      error: (error) => {
        console.error('Delete category error:', error);
        this.errorMessage =
          error?.error?.message || 'تعذر إخفاء التصنيف.';
        this.deletingId = null;
      }
    });
  }

  trackById(index: number, category: Category): number {
    return category.id;
  }

  onImageSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    this.errorMessage = 'يسمح فقط بصور JPG وPNG وWEBP.';
    input.value = '';
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    this.errorMessage = 'حجم الصورة يجب ألا يتجاوز 5 MB.';
    input.value = '';
    return;
  }

  this.selectedImageFile = file;
  this.imagePreviewUrl = URL.createObjectURL(file);
  this.form.image_url = '';
  this.errorMessage = '';
}

onImageUrlChanged(): void {
  this.selectedImageFile = null;
  this.imagePreviewUrl = this.form.image_url?.trim() || '';
}
}
