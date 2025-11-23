import api from '../../services/api';
import type { ProductImage } from '../../types';

export const uploadApi = {
    async uploadFiles(files: File[]): Promise<ProductImage[]> {
        const formData = new FormData();

        files.forEach((file) => {
            formData.append('files', file);
        });

        try {
            const response = await api.post('/api/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error: any) {
            console.error('API Error - uploadFiles:', error.response?.data || error.message);
            throw new Error(error.response?.data?.error?.message || 'Failed to upload files');
        }
    },

    async deleteFile(id: number | string): Promise<void> {
        try {
            await api.delete(`/api/upload/files/${id}`);
        } catch (error: any) {
            console.error(`API Error - deleteFile ${id}:`, error.response?.data || error.message);
            throw new Error(error.response?.data?.error?.message || 'Failed to delete file');
        }
    }
};
