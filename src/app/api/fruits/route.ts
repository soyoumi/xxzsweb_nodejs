import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// 果实数据类型
export interface Fruit {
  id: string;
  date: string;
  content: string;
  colorIndex: number; // 0-4 对应5种颜色
  createdAt: string;
  updatedAt: string;
}

// 5种颜色定义
export const FRUIT_COLORS = [
  { value: '#3D9940', name: '青果绿', description: '初生期，信心刚建立的时期' },
  { value: '#99B33D', name: '青黄', description: '执行期，信心考验执行期' },
  { value: '#E6A632', name: '橙黄', description: '固守期，信心需要固守的时期' },
  { value: '#FF6633', name: '橙红', description: '待熟期，信心待成熟' },
  { value: '#CC0F0F', name: '成熟红', description: '成熟期，信心已经成功！' },
];

// 数据文件路径
const dataFilePath = path.join(process.cwd(), 'data', 'fruits.json');

// 确保数据目录存在
function ensureDataDir() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

// 读取果实数据
function readFruits(): Fruit[] {
  try {
    ensureDataDir();
    if (fs.existsSync(dataFilePath)) {
      const data = fs.readFileSync(dataFilePath, 'utf-8');
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error reading fruits data:', error);
    return [];
  }
}

// 写入果实数据
function writeFruits(fruits: Fruit[]): void {
  try {
    ensureDataDir();
    fs.writeFileSync(dataFilePath, JSON.stringify(fruits, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing fruits data:', error);
    throw error;
  }
}

// 生成唯一ID
function generateId(): string {
  return `fruit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// GET - 获取所有果实
export async function GET() {
  try {
    const fruits = readFruits();
    return NextResponse.json({ success: true, data: fruits });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to read fruits' }, { status: 500 });
  }
}

// POST - 添加新果实
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, content, colorIndex } = body;

    if (!content || content.trim() === '') {
      return NextResponse.json({ success: false, error: '内容不能为空' }, { status: 400 });
    }

    if (colorIndex < 0 || colorIndex > 4) {
      return NextResponse.json({ success: false, error: '颜色索引无效' }, { status: 400 });
    }

    const fruits = readFruits();
    const now = new Date().toISOString();
    const newFruit: Fruit = {
      id: generateId(),
      date: date || now.split('T')[0],
      content: content.trim(),
      colorIndex,
      createdAt: now,
      updatedAt: now,
    };

    fruits.push(newFruit);
    writeFruits(fruits);

    return NextResponse.json({ success: true, data: newFruit });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create fruit' }, { status: 500 });
  }
}

// PUT - 更新果实
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, date, content, colorIndex } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: '缺少果实ID' }, { status: 400 });
    }

    if (content !== undefined && content.trim() === '') {
      return NextResponse.json({ success: false, error: '内容不能为空' }, { status: 400 });
    }

    const fruits = readFruits();
    const index = fruits.findIndex(f => f.id === id);

    if (index === -1) {
      return NextResponse.json({ success: false, error: '未找到该果实' }, { status: 404 });
    }

    const now = new Date().toISOString();
    fruits[index] = {
      ...fruits[index],
      date: date || fruits[index].date,
      content: content !== undefined ? content.trim() : fruits[index].content,
      colorIndex: colorIndex !== undefined ? colorIndex : fruits[index].colorIndex,
      updatedAt: now,
    };

    writeFruits(fruits);

    return NextResponse.json({ success: true, data: fruits[index] });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update fruit' }, { status: 500 });
  }
}

// DELETE - 删除果实
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: '缺少果实ID' }, { status: 400 });
    }

    const fruits = readFruits();
    const index = fruits.findIndex(f => f.id === id);

    if (index === -1) {
      return NextResponse.json({ success: false, error: '未找到该果实' }, { status: 404 });
    }

    fruits.splice(index, 1);
    writeFruits(fruits);

    return NextResponse.json({ success: true, message: '果实已删除' });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to delete fruit' }, { status: 500 });
  }
}
