
import React, { useState } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Textarea } from '@/components/ui/textarea.jsx';
import { Label } from '@/components/ui/label.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

const ObjectiveForm = ({ 
  etapaId, 
  initialData = null, 
  onSuccess, 
  onCancel,
  nextOrder = 1
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    titulo: initialData?.titulo || '',
    descricao: initialData?.descricao || ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.titulo.trim()) {
      toast.error('O título é obrigatório');
      return;
    }

    setLoading(true);
    try {
      if (initialData) {
        // Edit mode
        await pb.collection('objetivos').update(initialData.id, {
          titulo: formData.titulo,
          descricao: formData.descricao
        }, { $autoCancel: false });
        toast.success('Objetivo atualizado');
      } else {
        // Create mode
        await pb.collection('objetivos').create({
          titulo: formData.titulo,
          descricao: formData.descricao,
          etapaId: etapaId,
          ordem: nextOrder,
          concluido: false
        }, { $autoCancel: false });
        toast.success('Objetivo adicionado');
      }
      onSuccess();
    } catch (error) {
      console.error('Error saving objective:', error);
      toast.error('Erro ao salvar objetivo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-muted/50 p-4 rounded-xl border border-border">
      <div className="space-y-2">
        <Label htmlFor="titulo">Título *</Label>
        <Input
          id="titulo"
          value={formData.titulo}
          onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
          placeholder="Ex: Ler capítulo 1"
          className="bg-background"
          disabled={loading}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="descricao">Descrição (opcional)</Label>
        <Textarea
          id="descricao"
          value={formData.descricao}
          onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
          placeholder="Detalhes adicionais..."
          rows={2}
          className="bg-background resize-none"
          disabled={loading}
        />
      </div>
      <div className="flex gap-2 justify-end">
        <Button 
          type="button" 
          variant="ghost" 
          onClick={onCancel}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button 
          type="submit" 
          disabled={loading}
        >
          {loading ? 'Salvando...' : 'Salvar'}
        </Button>
      </div>
    </form>
  );
};

export default ObjectiveForm;
