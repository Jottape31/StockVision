const mongoose = require('mongoose');

// Subdocumento para o Endereçamento Logístico (Localização física tridimensional no armazém)
const LocationSchema = new mongoose.Schema({
    sector: {
        type: String,
        trim: true,
        default: 'Não Alocado'
    },
    row: { 
        type: String,
        trim: true,
        required: [true, 'A rua/corredor do galpão é obrigatória.']
    },
    building: {
        type: String,
        trim: true
    },
    floor: {
        type: String,
        trim: true
    },
    apartment: {
        type: String, // Representa o "apartamento" ou a posição/vão físico na prateleira
        trim: true
    }
}, { _id: false }); // Desabilita a geração automática de um _id para este subdocumento

// Schema Principal de Produtos
const ProductSchema = new mongoose.Schema({
    company: {
        type: String,
        required: [true, 'O produto precisa estar obrigatoriamente vinculado a uma empresa corporativa.'],
        trim: true
    },
    sku: {
        type: String,
        trim: true
    },
    name: {
        type: String,
        required: [true, 'O nome do produto é obrigatório.'],
        trim: true
    },
    category: {
        type: String,
        trim: true,
        default: 'Geral'
    },
    sellingPrice: {
        type: Number,
        required: [true, 'O preço de venda é obrigatório.'],
        min: [0, 'O preço de venda não pode ser negativo.']
    },
    acquisitionCost: {
        type: Number,
        required: [true, 'O custo de aquisição é obrigatório.'],
        min: [0, 'O custo de aquisição não pode ser negativo.']
    },
    supplier: {
        type: String,
        trim: true,
        default: 'Não Definido'
    },
    isIndeterminateExpiration: {
        type: Boolean,
        default: false
    },
    expirationDate: {
        type: Date,
        required: [function() { return !this.isIndeterminateExpiration; }, 'A data de validade é obrigatória caso não seja selecionada a opção indeterminada.']
    },
    quantityInStock: {
        type: Number,
        required: [true, 'A quantidade em estoque é obrigatória.'],
        min: [0, 'A quantidade em estoque não pode ser menor que zero.'],
        default: 0
    },
    minimumStock: {
        type: Number,
        required: [true, 'O nível de estoque mínimo é obrigatório.'],
        min: [0, 'O estoque mínimo não pode ser negativo.']
    },
    maximumStock: {
        type: Number,
        required: [true, 'O nível de estoque máximo é obrigatório.'],
        min: [0, 'O estoque máximo não pode ser menor que zero.']
    },
    location: {
        type: LocationSchema,
        required: [true, 'As coordenadas de endereçamento logístico WMS são obrigatórias.']
    },
    photo: {
        type: String,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Middleware pre-save para validar coerência logística básica dos parâmetros de estoque
ProductSchema.pre('save', function(next) {
    if (this.minimumStock > this.maximumStock) {
        return next(new Error('Regra Logística Violada: O estoque mínimo não pode ser maior do que o estoque máximo.'));
    }
    next();
});

module.exports = mongoose.model('Product', ProductSchema);