import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Upload, X } from 'lucide-react';
import { productApi, categoryApi, uploadApi, productVariantApi } from '../../api';
import type { Product, Category, StrapiResponse, ProductImage } from '../../types';
import { VariantManager } from '../../components/variants';
import type { Variant } from "../../components/variants"

// --- Styled Components ---

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const PageTitle = styled.h1`
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const PageSubtitle = styled.p`
  color: var(--text-tertiary);
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 0.75rem;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  background: var(--bg-primary);
  color: var(--text-secondary);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background: var(--bg-tertiary);
  }
  
  svg {
    margin-right: 0.5rem;
    width: 1rem;
    height: 1rem;
  }
`;

const PrimaryButton = styled(ActionButton)`
  background: var(--primary-600);
  color: white;
  border-color: var(--primary-600);
  
  &:hover {
    background: var(--primary-700);
  }
  
  &:disabled {
    background: var(--text-tertiary);
    border-color: var(--text-tertiary);
    cursor: not-allowed;
  }
`;

const FormContainer = styled.div`
  background: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  border: 1px solid var(--border-color);
  overflow: hidden;
`;

const Form = styled.form`
  padding: 1.5rem;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;

  @media (min-width: 1024px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const FormSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormSectionTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-primary);
`;

const Input = styled.input`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
    box-shadow: 0 0 0 2px var(--primary-100);
  }
`;

const TextArea = styled.textarea`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  resize: vertical;
  min-height: 100px;
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
    box-shadow: 0 0 0 2px var(--primary-100);
  }
`;

const Select = styled.select`
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  
  &:focus {
    outline: none;
    border-color: var(--primary-500);
    box-shadow: 0 0 0 2px var(--primary-100);
  }
`;

const CheckboxContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Checkbox = styled.input`
  width: 1rem;
  height: 1rem;
  color: var(--primary-600);
  background-color: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 0.25rem;
`;

const FileUploadContainer = styled.div`
  border: 2px dashed var(--border-color);
  border-radius: 0.375rem;
  padding: 1.5rem;
  text-align: center;
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--primary-500);
  }
`;

const FileUploadLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--primary-600);
  font-weight: 500;
  cursor: pointer;
  
  &:hover {
    color: var(--primary-700);
  }
`;

const FileInput = styled.input`
  display: none;
`;

const ImagePreviewGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
`;

const ImagePreview = styled.div`
  position: relative;
  width: 100%;
  padding-bottom: 100%; /* 1:1 Aspect Ratio */
  border-radius: 0.375rem;
  overflow: hidden;
  border: 1px solid var(--border-color);
  
  img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const RemoveImageButton = styled.button`
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: rgba(0, 0, 0, 0.7);
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 400px;
  
  &::after {
    content: '';
    width: 3rem;
    height: 3rem;
    border: 2px solid var(--primary-600);
    border-top: 2px solid transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
`;

const ErrorMessage = styled.div`
  background: var(--error-50);
  border: 1px solid var(--error-200);
  color: var(--error-700);
  padding: 1rem;
  border-radius: 0.375rem;
  margin-bottom: 1rem;
`;

const PriceInputContainer = styled.div`
  position: relative;
`;

const PricePrefix = styled.span`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary);
`;

const PriceInput = styled(Input)`
  padding-left: 2.5rem;
`;

// --- Tab Components ---

const TabContainer = styled.div`
  border-bottom: 1px solid var(--border-color);
  padding: 0 1.5rem;
  display: flex;
  gap: 2rem;
  background: var(--bg-primary);
`;

const Tab = styled.button<{ $active: boolean }>`
  padding: 1rem 0;
  border: none;
  background: none;
  font-size: 0.875rem;
  font-weight: 500;
  color: ${props => props.$active ? 'var(--primary-600)' : 'var(--text-secondary)'};
  border-bottom: 2px solid ${props => props.$active ? 'var(--primary-600)' : 'transparent'};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    color: var(--primary-600);
  }
`;

const TabContent = styled.div`
  padding: 1.5rem;
`;

// --- Types & Component ---

interface ProductFormData {
  name: string;
  description: string;
  base_price: number;
  sku: string;
  category: number | null;
  is_active: boolean;
  low_stock_threshold: number;
}

// Extended Variant type to include documentId for Strapi v5
interface ExtendedVariant extends Variant {
  documentId?: string;
}

export const ProductForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    base_price: 0,
    sku: '',
    category: null,
    is_active: true,
    low_stock_threshold: 10
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newFilePreviews, setNewFilePreviews] = useState<string[]>([]);

  // Variant State
  const [variants, setVariants] = useState<ExtendedVariant[]>([]);
  const [initialVariants, setInitialVariants] = useState<ExtendedVariant[]>([]); // To track deletions
  const [numericProductId, setNumericProductId] = useState<number | null>(null);

  const [activeTab, setActiveTab] = useState<'basic' | 'variants'>('basic');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();

    // Cleanup previews on unmount
    return () => {
      newFilePreviews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch categories
      const categoriesResponse = await categoryApi.getCategories();
      setCategories(categoriesResponse.data || []);

      // If editing, fetch product details
      if (id) {
        // id here is likely a documentId (string)
        const response = await productApi.getProductById(id);
        const product = response.data;
        if (product) {
          setNumericProductId(product.id); // Store the numeric ID

          setFormData({
            name: product.attributes.name,
            description: product.attributes.description || '',
            base_price: product.attributes.base_price,
            sku: product.attributes.sku,
            category: product.attributes.category?.data?.id || null,
            is_active: product.attributes.is_active,
            low_stock_threshold: product.attributes.low_stock_threshold || 10
          });

          if (product.attributes.images?.data) {
            setExistingImages(product.attributes.images.data);
          }

          // Fetch variants using the numeric ID
          try {
            const variantsResponse = await productVariantApi.getVariantsByProduct(product.id);
            if (variantsResponse.data) {
              const mappedVariants = variantsResponse.data.map(v => ({
                id: v.id,
                documentId: v.documentId, // Capture documentId
                size: v.attributes.size,
                color: v.attributes.color,
                stock_quantity: v.attributes.stock_quantity,
                cost_price: v.attributes.cost_price ? parseFloat(v.attributes.cost_price.toString()) : undefined,
                barcode: v.attributes.barcode
              }));
              setVariants(mappedVariants);
              setInitialVariants(mappedVariants); // Store initial state
            }
          } catch (err) {
            console.error('Failed to fetch variants:', err);
          }
        }
      }
    } catch (error: any) {
      console.error('Error fetching data:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      setNewFiles(prev => [...prev, ...files]);

      const previews = files.map(file => URL.createObjectURL(file));
      setNewFilePreviews(prev => [...prev, ...previews]);
    }
  };

  const handleRemoveExistingImage = (imageId: number) => {
    setExistingImages(prev => prev.filter(img => img.id !== imageId));
  };

  const handleRemoveNewFile = (index: number) => {
    setNewFiles(prev => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(newFilePreviews[index]);
    setNewFilePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      // 1. Upload new files if any
      let uploadedImageIds: number[] = [];
      if (newFiles.length > 0) {
        const uploadedImages = await uploadApi.uploadFiles(newFiles);
        uploadedImageIds = uploadedImages.map(img => img.id);
      }

      // 2. Combine with existing image IDs
      const allImageIds = [
        ...existingImages.map(img => img.id),
        ...uploadedImageIds
      ];

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        base_price: parseFloat(formData.base_price.toString()),
        sku: formData.sku.trim(),
        category: formData.category,
        is_active: formData.is_active,
        low_stock_threshold: formData.low_stock_threshold,
        images: allImageIds
      };

      // Validation
      if (!productData.name || !productData.sku || productData.base_price < 0) {
        throw new Error('Please fill in all required fields with valid values');
      }

      let targetProductId = numericProductId;

      if (isEditing && id) {
        await productApi.updateProduct(id, productData);
      } else {
        const response = await productApi.createProduct(productData);
        if (response.data) {
          targetProductId = response.data.id;
        }
      }

      // 3. Handle Variants
      if (targetProductId) {
        // A. Handle Deletions
        // Find variants that were in initialVariants but are NOT in current variants
        const currentVariantIds = new Set(variants.filter(v => v.id).map(v => v.id));
        const variantsToDelete = initialVariants.filter(v => v.id && !currentVariantIds.has(v.id));

        for (const variant of variantsToDelete) {
          if (variant.id) {
            // Use documentId if available, otherwise id
            const idToDelete = variant.documentId || variant.id;
            await productVariantApi.deleteVariant(idToDelete);
          }
        }

        // B. Handle Creations and Updates
        for (const variant of variants) {
          const variantData = {
            product: targetProductId,
            size: variant.size,
            color: variant.color,
            stock_quantity: variant.stock_quantity,
            cost_price: variant.cost_price,
            barcode: variant.barcode
          };

          if (variant.id) {
            // Update existing
            const idToUpdate = variant.documentId || variant.id;
            await productVariantApi.updateVariant(idToUpdate, variantData);
          } else {
            // Create new
            await productVariantApi.createVariant(variantData);
          }
        }
      }

      navigate('/products');
    } catch (error: any) {
      console.error('Failed to save product:', error);
      setError(error.message || 'Failed to save product. Please check your permissions.');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof ProductFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      {/* Header */}
      <PageHeader>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <ActionButton onClick={() => navigate('/products')}>
            <ArrowLeft size={16} />
          </ActionButton>
          <div>
            <PageTitle>
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </PageTitle>
            <PageSubtitle>
              {isEditing ? 'Update product information' : 'Create a new product in your catalog'}
            </PageSubtitle>
          </div>
        </div>
        <HeaderActions>
          <ActionButton onClick={() => navigate('/products')}>
            Cancel
          </ActionButton>
          <PrimaryButton onClick={handleSubmit} disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Product'}
          </PrimaryButton>
        </HeaderActions>
      </PageHeader>

      {error && (
        <ErrorMessage>
          {error}
        </ErrorMessage>
      )}

      {/* Form */}
      <FormContainer>
        <TabContainer>
          <Tab
            type="button"
            $active={activeTab === 'basic'}
            onClick={() => setActiveTab('basic')}
          >
            Basic Information
          </Tab>
          <Tab
            type="button"
            $active={activeTab === 'variants'}
            onClick={() => setActiveTab('variants')}
          >
            Variants ({variants.length})
          </Tab>
        </TabContainer>

        <Form onSubmit={handleSubmit}>
          {activeTab === 'basic' ? (
            <TabContent>
              <FormGrid>
                {/* Basic Information */}
                <FormSection>
                  <FormSectionTitle>General Details</FormSectionTitle>

                  <FormGroup>
                    <Label htmlFor="name">Product Name *</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      required
                      placeholder="e.g., Summer T-Shirt"
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="sku">SKU (Stock Keeping Unit) *</Label>
                    <Input
                      id="sku"
                      type="text"
                      value={formData.sku}
                      onChange={(e) => handleChange('sku', e.target.value)}
                      required
                      placeholder="e.g., TSHIRT-SUMMER-001"
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      id="category"
                      value={formData.category || ''}
                      onChange={(e) => handleChange('category', e.target.value ? Number(e.target.value) : null)}
                    >
                      <option value="">Select a category</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.attributes.name}
                        </option>
                      ))}
                    </Select>
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="description">Description</Label>
                    <TextArea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      placeholder="Enter product description..."
                    />
                  </FormGroup>
                </FormSection>

                {/* Pricing & Inventory */}
                <FormSection>
                  <FormSectionTitle>Pricing & Settings</FormSectionTitle>

                  <FormGroup>
                    <Label htmlFor="base_price">Base Price *</Label>
                    <PriceInputContainer>
                      <PricePrefix>ETB</PricePrefix>
                      <PriceInput
                        id="base_price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.base_price}
                        onChange={(e) => handleChange('base_price', e.target.value)}
                        required
                      />
                    </PriceInputContainer>
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="low_stock_threshold">Low Stock Threshold</Label>
                    <Input
                      id="low_stock_threshold"
                      type="number"
                      min="0"
                      value={formData.low_stock_threshold}
                      onChange={(e) => handleChange('low_stock_threshold', parseInt(e.target.value) || 0)}
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label>Status</Label>
                    <CheckboxContainer>
                      <Checkbox
                        id="is_active"
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => handleChange('is_active', e.target.checked)}
                      />
                      <Label htmlFor="is_active" style={{ marginBottom: 0 }}>
                        Active (Visible to customers)
                      </Label>
                    </CheckboxContainer>
                  </FormGroup>

                  <FormGroup>
                    <Label>Product Images</Label>
                    <FileUploadContainer>
                      <Upload size={24} style={{ marginBottom: '0.5rem', color: 'var(--primary-600)' }} />
                      <p style={{ marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                        Drag and drop images here, or click to select
                      </p>
                      <FileUploadLabel>
                        <FileInput
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleFileSelect}
                        />
                        Browse Files
                      </FileUploadLabel>
                    </FileUploadContainer>

                    <ImagePreviewGrid>
                      {existingImages.map((img) => (
                        <ImagePreview key={img.id}>
                          <img src={`http://localhost:1337${img.attributes.url}`} alt="Product" />
                          <RemoveImageButton
                            type="button"
                            onClick={() => handleRemoveExistingImage(img.id)}
                          >
                            <X size={12} />
                          </RemoveImageButton>
                        </ImagePreview>
                      ))}
                      {newFilePreviews.map((url, index) => (
                        <ImagePreview key={`new-${index}`}>
                          <img src={url} alt="New upload" />
                          <RemoveImageButton
                            type="button"
                            onClick={() => handleRemoveNewFile(index)}
                          >
                            <X size={12} />
                          </RemoveImageButton>
                        </ImagePreview>
                      ))}
                    </ImagePreviewGrid>
                  </FormGroup>
                </FormSection>
              </FormGrid>
            </TabContent>
          ) : (
            <TabContent>
              <VariantManager
                variants={variants}
                onChange={setVariants}
                productSku={formData.sku}
              />
            </TabContent>
          )}
        </Form>
      </FormContainer>
    </div>
  );
};