export interface Product {
    id: string;
    name: string;
    description: string;
    imageUrl: string;
    productUrl: string;
    category: 'sweet' | 'spicy' | 'fruity' | 'nutty' | 'classic';
}

export const PRODUCTS: Product[] = [
    {
        id: '1',
        name: 'Banana Halwa',
        description: 'Authentic Premium Kozhikoden Halwa',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Banana+Halwa+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/banana-halwa/',
        category: 'fruity'
    },
    {
        id: '2',
        name: 'Dry Fruit Black Halwa',
        description: 'Authentic Premium Kozhikoden Halwa loaded with dry fruits',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Dry+Fruit+Black+Halwa+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/dry-fruit-black-halwa/',
        category: 'nutty'
    },
    {
        id: '3',
        name: 'Dates Halwa',
        description: 'Rich Dates Authentic Premium Kozhikoden Halwa',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Dates+Halwa+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/dates-halwa/',
        category: 'fruity'
    },
    {
        id: '4',
        name: 'Black Jaggery Halwa',
        description: 'Classic Authentic Premium Kozhikoden Halwa made with Jaggery',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Black+Jaggery+Halwa+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/blackhalwa/',
        category: 'classic'
    },
    {
        id: '5',
        name: 'Honey Dry Fruit Halwa',
        description: 'Premium Halwa with Honey and Dry Fruits',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Honey+Dry+Fruit+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/honey-fruit-halwa/',
        category: 'sweet'
    },
    {
        id: '6',
        name: 'Badam Halwa',
        description: 'Almond rich Authentic Premium Kozhikoden Halwa',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Badam+Halwa+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/badam-halwa/',
        category: 'nutty'
    },
    {
        id: '7',
        name: 'Carrot Halwa',
        description: 'Authentic Premium Kozhikoden Halwa with Carrot',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Carrot+Halwa+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/carrothalwa/',
        category: 'sweet'
    },
    {
        id: '8',
        name: 'Green Chilli Halwa',
        description: 'Spicy and Sweet Authentic Premium Kozhikoden Halwa',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Green+Chilli+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/greenchillihalwa/',
        category: 'spicy'
    },
    {
        id: '9',
        name: 'Cashew Halwa',
        description: 'Premium Ghee Halwa with Cashews',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Cashew+Halwa+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/gheehalwa/',
        category: 'nutty'
    },
    {
        id: '10',
        name: 'Pineapple Halwa',
        description: 'Fruity Pineapple Authentic Premium Kozhikoden Halwa',
        imageUrl: 'https://fluwa.s3.ap-south-1.amazonaws.com/Pineapple+Halwa+%E2%80%93+Authentic+Premium+Kozhikoden+Halwa.jpg',
        productUrl: 'https://www.fulva.in/product/pineapple-halwa/',
        category: 'fruity'
    }
];
