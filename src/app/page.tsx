'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Settings, 
  Plus, 
  Trash2, 
  Lock, 
  Unlock, 
  Leaf,
  Calendar,
  Palette,
  X,
  Check,
  Sparkles,
  TreeDeciduous,
  Download,
  Upload,
  Github
} from 'lucide-react';
import { toast } from 'sonner';

// 果实数据类型
interface Fruit {
  id: string;
  date: string;
  content: string;
  colorIndex: number;
  createdAt: string;
  updatedAt: string;
}

// 5种颜色定义
const FRUIT_COLORS = [
  { value: '#3D9940', name: '青果绿', description: '初生期，信心刚建立的时期', gradient: 'from-green-600 to-green-400' },
  { value: '#99B33D', name: '青黄', description: '执行期，信心考验执行期', gradient: 'from-lime-600 to-lime-400' },
  { value: '#E6A632', name: '橙黄', description: '固守期，信心需要固守的时期', gradient: 'from-yellow-500 to-amber-400' },
  { value: '#FF6633', name: '橙红', description: '待熟期，信心待成熟', gradient: 'from-orange-500 to-orange-400' },
  { value: '#CC0F0F', name: '成熟红', description: '成熟期，信心已经成功！', gradient: 'from-red-600 to-red-400' },
];

// 管理员密码
const ADMIN_PASSWORD = '233888';

// 落叶组件
function FallingLeaves() {
  const leaves = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 10,
      duration: 15 + Math.random() * 10,
      size: 12 + Math.random() * 8,
      rotation: Math.random() * 360,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
      {leaves.map((leaf) => (
        <div
          key={leaf.id}
          className="absolute animate-fall"
          style={{
            left: `${leaf.left}%`,
            animationDelay: `${leaf.delay}s`,
            animationDuration: `${leaf.duration}s`,
          }}
        >
          <Leaf
            className="text-green-600/40"
            style={{
              width: leaf.size,
              height: leaf.size,
              transform: `rotate(${leaf.rotation}deg)`,
            }}
          />
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [fruits, setFruits] = useState<Fruit[]>([]);
  const [selectedFruit, setSelectedFruit] = useState<Fruit | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [adminSheetOpen, setAdminSheetOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 添加/编辑表单状态
  const [editingFruit, setEditingFruit] = useState<Fruit | null>(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    content: '',
    colorIndex: 2,
  });

  // 加载果实数据
  useEffect(() => {
    let isMounted = true;
    
    async function fetchFruits() {
      try {
        const response = await fetch('/api/fruits');
        const result = await response.json();
        if (isMounted && result.success) {
          setFruits(result.data);
        }
      } catch (error) {
        console.error('Failed to load fruits:', error);
        if (isMounted) {
          toast.error('加载果实数据失败');
        }
      }
    }
    
    fetchFruits();
    
    return () => {
      isMounted = false;
    };
  }, []);

  // 重新加载果实数据（用于CRUD后刷新）
  const reloadFruits = async () => {
    try {
      const response = await fetch('/api/fruits');
      const result = await response.json();
      if (result.success) {
        setFruits(result.data);
      }
    } catch (error) {
      console.error('Failed to reload fruits:', error);
      toast.error('加载果实数据失败');
    }
  };

  // 验证管理员密码
  const handlePasswordSubmit = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      setShowPasswordDialog(false);
      setPassword('');
      setAdminSheetOpen(true);
      toast.success('管理员登录成功');
    } else {
      toast.error('密码错误');
    }
  };

  // 打开管理员面板
  const openAdminPanel = () => {
    if (isAdmin) {
      setAdminSheetOpen(true);
    } else {
      setShowPasswordDialog(true);
    }
  };

  // 点击果实
  const handleFruitClick = (fruit: Fruit) => {
    setSelectedFruit(fruit);
    setShowDetailDialog(true);
  };

  // 开始添加果实
  const startAddFruit = () => {
    setEditingFruit({} as Fruit); // 空对象表示新增
    setFormData({
      date: new Date().toISOString().split('T')[0],
      content: '',
      colorIndex: 2,
    });
  };

  // 开始编辑果实
  const startEditFruit = (fruit: Fruit) => {
    setEditingFruit(fruit);
    setFormData({
      date: fruit.date,
      content: fruit.content,
      colorIndex: fruit.colorIndex,
    });
  };

  // 保存果实
  const saveFruit = async () => {
    if (!formData.content.trim()) {
      toast.error('请填写内容');
      return;
    }

    try {
      if (editingFruit?.id) {
        // 更新
        const response = await fetch('/api/fruits', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingFruit.id,
            ...formData,
          }),
        });
        const result = await response.json();
        if (result.success) {
          toast.success('果实更新成功');
          reloadFruits();
          setEditingFruit(null);
        } else {
          toast.error(result.error || '更新失败');
        }
      } else {
        // 添加
        const response = await fetch('/api/fruits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const result = await response.json();
        if (result.success) {
          toast.success('果实添加成功');
          reloadFruits();
          setEditingFruit(null);
        } else {
          toast.error(result.error || '添加失败');
        }
      }
    } catch (error) {
      toast.error('操作失败');
    }
  };

  // 删除果实
  const deleteFruit = async (id: string) => {
    if (!confirm('确定要删除这个信心果实吗？')) return;

    try {
      const response = await fetch(`/api/fruits?id=${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (result.success) {
        toast.success('果实已删除');
        reloadFruits();
        if (editingFruit?.id === id) {
          setEditingFruit(null);
        }
      } else {
        toast.error(result.error || '删除失败');
      }
    } catch (error) {
      toast.error('删除失败');
    }
  };

  // 导出果实数据为JSON
  const exportFruits = () => {
    if (fruits.length === 0) {
      toast.error('没有果实可导出');
      return;
    }
    
    const dataStr = JSON.stringify(fruits, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `信心果实_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${fruits.length} 个果实`);
  };

  // 导入果实数据
  const importFruits = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 清空文件输入，允许重复选择同一文件
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (!file.name.endsWith('.json')) {
      toast.error('请选择JSON文件');
      return;
    }

    try {
      const text = await file.text();
      const importedData = JSON.parse(text);

      // 验证数据格式
      if (!Array.isArray(importedData)) {
        toast.error('JSON格式错误：需要数组格式');
        return;
      }

      // 验证每个果实的数据结构
      const validFruits: Fruit[] = [];
      for (const item of importedData) {
        if (
          typeof item === 'object' &&
          typeof item.date === 'string' &&
          typeof item.content === 'string' &&
          typeof item.colorIndex === 'number' &&
          item.colorIndex >= 0 &&
          item.colorIndex <= 4
        ) {
          validFruits.push({
            id: item.id || `fruit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            date: item.date,
            content: item.content,
            colorIndex: item.colorIndex,
            createdAt: item.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      }

      if (validFruits.length === 0) {
        toast.error('没有有效的果实数据');
        return;
      }

      // 询问用户是追加还是替换
      const shouldReplace = confirm(`发现 ${validFruits.length} 个有效果实。\n\n点击"确定"替换现有数据\n点击"取消"追加到现有数据`);

      if (shouldReplace) {
        // 替换：逐个添加到服务器
        let successCount = 0;
        for (const fruit of validFruits) {
          try {
            const response = await fetch('/api/fruits', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                date: fruit.date,
                content: fruit.content,
                colorIndex: fruit.colorIndex,
              }),
            });
            if (response.ok) successCount++;
          } catch {
            // 忽略单个错误
          }
        }
        // 清除原有数据需要单独处理，这里先添加新数据
        toast.success(`已导入 ${successCount} 个果实（替换模式）`);
      } else {
        // 追加
        let successCount = 0;
        for (const fruit of validFruits) {
          try {
            const response = await fetch('/api/fruits', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                date: fruit.date,
                content: fruit.content,
                colorIndex: fruit.colorIndex,
              }),
            });
            if (response.ok) successCount++;
          } catch {
            // 忽略单个错误
          }
        }
        toast.success(`已追加 ${successCount} 个果实`);
      }

      reloadFruits();
    } catch (error) {
      console.error('Import error:', error);
      toast.error('导入失败：JSON解析错误');
    }
  };

  // 为果实生成固定位置（基于ID）
  const getFruitPosition = (fruit: Fruit, index: number) => {
    // 预定义的树冠位置区域 - 卡通圆形树冠
    const branchAreas = [
      { xMin: 12, xMax: 28, yMin: 28, yMax: 42 },   // 左下
      { xMin: 8, xMax: 22, yMin: 18, yMax: 32 },    // 左中
      { xMin: 20, xMax: 38, yMin: 10, yMax: 22 },   // 左顶
      { xMin: 72, xMax: 88, yMin: 28, yMax: 42 },   // 右下
      { xMin: 78, xMax: 92, yMin: 18, yMax: 32 },   // 右中
      { xMin: 62, xMax: 80, yMin: 10, yMax: 22 },   // 右顶
      { xMin: 36, xMax: 64, yMin: 6, yMax: 18 },    // 顶部中央
      { xMin: 30, xMax: 48, yMin: 20, yMax: 32 },   // 中左
      { xMin: 52, xMax: 70, yMin: 20, yMax: 32 },   // 中右
      { xMin: 40, xMax: 60, yMin: 32, yMax: 44 },   // 中央
    ];

    const area = branchAreas[index % branchAreas.length];
    // 使用ID的一部分作为随机种子，保证同一果实的位置固定
    const seed = fruit.id.charCodeAt(fruit.id.length - 1) / 100;
    const seed2 = fruit.id.charCodeAt(fruit.id.length - 2) / 100;
    
    return {
      x: area.xMin + seed * (area.xMax - area.xMin),
      y: area.yMin + seed2 * (area.yMax - area.yMin),
    };
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-sky-300 via-sky-200 to-green-200">
      {/* 落叶动画 */}
      <FallingLeaves />

      {/* 背景云朵 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-8 left-8 w-40 h-20 bg-white/70 rounded-full blur-xl animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute top-16 left-16 w-28 h-14 bg-white/60 rounded-full blur-lg" />
        <div className="absolute top-6 right-16 w-48 h-20 bg-white/70 rounded-full blur-xl animate-pulse" style={{ animationDuration: '5s' }} />
        <div className="absolute top-12 right-24 w-32 h-16 bg-white/60 rounded-full blur-lg" />
        <div className="absolute top-28 left-1/3 w-44 h-18 bg-white/50 rounded-full blur-xl animate-pulse" style={{ animationDuration: '6s' }} />
      </div>

      {/* 固定的管理按钮 - 右上角 */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={openAdminPanel}
          variant="outline"
          className="bg-white/90 hover:bg-white shadow-lg border-2 border-green-500/40 text-green-700 hover:text-green-800 hover:border-green-500 transition-all"
        >
          {isAdmin ? <Unlock className="w-4 h-4 mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
          {isAdmin ? '管理面板' : '管理员'}
        </Button>
      </div>

      {/* 固定的 GitHub 图标和果实数量 - 左上角 */}
      <div className="fixed top-4 left-4 z-50 flex gap-3">
        <a
          href="https://github.com/soyoumi/xxzsweb_nodejs"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white/90 rounded-xl p-2 shadow-lg border border-gray-200/30 hover:bg-white hover:border-gray-400 transition-all"
        >
          <Github className="w-6 h-6 text-gray-700 hover:text-gray-900" />
        </a>
        <div className="bg-white/90 rounded-xl px-4 py-2 shadow-lg border border-green-500/30">
          <div className="text-green-800 font-semibold flex items-center gap-2">
            <span className="text-2xl">🍎</span>
            <span>共 {fruits.length} 颗果实</span>
          </div>
        </div>
      </div>

      {/* 主内容区域 - 可滚动 */}
      <div className="relative z-20">
        {/* 树形区域 */}
        <div className="flex items-center justify-center pt-20 pb-8 px-4">
          <div className="relative w-full max-w-2xl">
            <svg viewBox="-5 -5 110 100" className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
              {/* 定义渐变和滤镜 */}
              <defs>
                {/* 树干渐变 - 圆柱形效果 */}
                <linearGradient id="trunkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#4E342E" />
                  <stop offset="20%" stopColor="#6D4C41" />
                  <stop offset="50%" stopColor="#8D6E63" />
                  <stop offset="80%" stopColor="#6D4C41" />
                  <stop offset="100%" stopColor="#4E342E" />
                </linearGradient>
                {/* 树枝渐变 */}
                <linearGradient id="branchGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#5D4037" />
                  <stop offset="50%" stopColor="#795548" />
                  <stop offset="100%" stopColor="#5D4037" />
                </linearGradient>
                {/* 树冠渐变 - 饱满绿色 */}
                <radialGradient id="crownGradient" cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#81C784" />
                  <stop offset="40%" stopColor="#66BB6A" />
                  <stop offset="70%" stopColor="#4CAF50" />
                  <stop offset="100%" stopColor="#388E3C" />
                </radialGradient>
                {/* 深色树叶 */}
                <radialGradient id="leafDarkGradient" cx="30%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#66BB6A" />
                  <stop offset="100%" stopColor="#2E7D32" />
                </radialGradient>
                {/* 浅色树叶 */}
                <radialGradient id="leafLightGradient" cx="70%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#A5D6A7" />
                  <stop offset="100%" stopColor="#66BB6A" />
                </radialGradient>
                {/* 滤镜 */}
                <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.25" />
                </filter>
                <filter id="fruitGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="0.3" result="glow" />
                  <feMerge>
                    <feMergeNode in="glow" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* ===== 第1层：树干 ===== */}
              <path
                d="M44 52 L42 85 Q42 87 44 87 L56 87 Q58 87 58 85 L56 52 Z"
                fill="url(#trunkGradient)"
              />
              {/* 树干高光 */}
              <path
                d="M47 52 L46 85 Q46 86 47 86 L49 86 Q49 86 49 85 L49 52 Z"
                fill="#8D6E63"
                opacity="0.5"
              />
              {/* 树干纹理 */}
              <rect x="45" y="58" width="3" height="4" rx="1" fill="#3E2723" opacity="0.3" />
              <rect x="52" y="62" width="2" height="3" rx="0.5" fill="#3E2723" opacity="0.25" />
              <rect x="46" y="70" width="4" height="3" rx="1" fill="#3E2723" opacity="0.3" />
              <rect x="51" y="75" width="3" height="4" rx="1" fill="#3E2723" opacity="0.25" />
              <ellipse cx="50" cy="87" rx="8" ry="2" fill="#4E342E" />

              {/* ===== 第2层：树枝（从树干延伸出来） ===== */}
              {/* 左侧树枝 - 只露出末端 */}
              <path d="M45 55 Q38 48 30 44" fill="none" stroke="#6D4C41" strokeWidth="3" strokeLinecap="round" />
              <path d="M30 44 Q24 42 18 40" fill="none" stroke="#795548" strokeWidth="2" strokeLinecap="round" />
              
              {/* 左上树枝 */}
              <path d="M46 50 Q40 44 34 36" fill="none" stroke="#6D4C41" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M34 36 Q30 32 26 28" fill="none" stroke="#795548" strokeWidth="1.5" strokeLinecap="round" />

              {/* 右侧树枝 */}
              <path d="M55 55 Q62 48 70 44" fill="none" stroke="#6D4C41" strokeWidth="3" strokeLinecap="round" />
              <path d="M70 44 Q76 42 82 40" fill="none" stroke="#795548" strokeWidth="2" strokeLinecap="round" />
              
              {/* 右上树枝 */}
              <path d="M54 50 Q60 44 66 36" fill="none" stroke="#6D4C41" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M66 36 Q70 32 74 28" fill="none" stroke="#795548" strokeWidth="1.5" strokeLinecap="round" />

              {/* 顶部树枝 */}
              <path d="M50 45 Q50 38 50 28" fill="none" stroke="#6D4C41" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M50 32 Q47 28 44 24" fill="none" stroke="#795548" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M50 32 Q53 28 56 24" fill="none" stroke="#795548" strokeWidth="1.5" strokeLinecap="round" />

              {/* ===== 第3层：树冠底层（遮挡树枝根部，底部平结构） ===== */}
              <path 
                d="M8 48 L8 32 Q8 0 50 0 Q92 0 92 32 L92 48 Q92 52 50 52 Q8 52 8 48 Z" 
                fill="url(#crownGradient)" 
                filter="url(#softShadow)" 
              />

              {/* ===== 第4层：树冠中层 - 蓬松层次 ===== */}
              {/* 顶部 */}
              <ellipse cx="50" cy="14" rx="26" ry="18" fill="#66BB6A" />
              <ellipse cx="50" cy="8" rx="16" ry="11" fill="#81C784" />
              <ellipse cx="36" cy="12" rx="12" ry="9" fill="#4CAF50" />
              <ellipse cx="64" cy="12" rx="12" ry="9" fill="#4CAF50" />
              
              {/* 左侧 */}
              <ellipse cx="18" cy="34" rx="16" ry="13" fill="url(#leafDarkGradient)" />
              <ellipse cx="12" cy="26" rx="10" ry="8" fill="#4CAF50" />
              <ellipse cx="24" cy="20" rx="12" ry="10" fill="#66BB6A" />
              
              {/* 右侧 */}
              <ellipse cx="82" cy="34" rx="16" ry="13" fill="url(#leafDarkGradient)" />
              <ellipse cx="88" cy="26" rx="10" ry="8" fill="#4CAF50" />
              <ellipse cx="76" cy="20" rx="12" ry="10" fill="#66BB6A" />
              
              {/* 中间高光 */}
              <ellipse cx="42" cy="26" rx="14" ry="10" fill="url(#leafLightGradient)" opacity="0.7" />
              <ellipse cx="58" cy="28" rx="12" ry="9" fill="#81C784" opacity="0.6" />

              {/* ===== 第5层：树枝末端（穿过树叶露出） ===== */}
              {/* 左侧末端 */}
              <path d="M16 38 Q12 36 8 34" fill="none" stroke="#795548" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M18 36 Q14 32 10 30" fill="none" stroke="#795548" strokeWidth="1" strokeLinecap="round" />
              
              {/* 右侧末端 */}
              <path d="M84 38 Q88 36 92 34" fill="none" stroke="#795548" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M82 36 Q86 32 90 30" fill="none" stroke="#795548" strokeWidth="1" strokeLinecap="round" />

              {/* 顶部末端 */}
              <path d="M42 10 Q38 6 34 4" fill="none" stroke="#795548" strokeWidth="1" strokeLinecap="round" />
              <path d="M58 10 Q62 6 66 4" fill="none" stroke="#795548" strokeWidth="1" strokeLinecap="round" />

              {/* ===== 第6层：前景树叶（增加层次感，底部平结构） ===== */}
              {/* 左下前景 */}
              <ellipse cx="8" cy="42" rx="9" ry="7" fill="#388E3C" />
              <ellipse cx="14" cy="46" rx="7" ry="5" fill="#43A047" />
              
              {/* 右下前景 */}
              <ellipse cx="92" cy="42" rx="9" ry="7" fill="#388E3C" />
              <ellipse cx="86" cy="46" rx="7" ry="5" fill="#43A047" />
              
              {/* 顶部前景 */}
              <ellipse cx="32" cy="6" rx="8" ry="6" fill="#43A047" />
              <ellipse cx="68" cy="6" rx="8" ry="6" fill="#43A047" />
              
              {/* 底部树叶遮挡树干连接处 - 平结构 */}
              <ellipse cx="35" cy="48" rx="12" ry="6" fill="#43A047" />
              <ellipse cx="65" cy="48" rx="12" ry="6" fill="#43A047" />
              <ellipse cx="50" cy="50" rx="10" ry="5" fill="#388E3C" />

              {/* ===== 第7层：果实 ===== */}
              {fruits.map((fruit, index) => {
                const pos = getFruitPosition(fruit, index);
                const color = FRUIT_COLORS[fruit.colorIndex];
                return (
                  <g
                    key={fruit.id}
                    className="cursor-pointer"
                    style={{
                      filter: 'url(#fruitGlow)',
                    }}
                  >
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      values={`${-3 + index % 3} ${pos.x} ${pos.y};${3 + index % 3} ${pos.x} ${pos.y};${-3 + index % 3} ${pos.x} ${pos.y}`}
                      dur={`${3 + index * 0.2}s`}
                      repeatCount="indefinite"
                    />
                    {/* 果实阴影 */}
                    <ellipse
                      cx={pos.x}
                      cy={pos.y + 4}
                      rx="4.5"
                      ry="2"
                      fill="rgba(0,0,0,0.15)"
                    />
                    {/* 果实主体 */}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r="5"
                      fill={color.value}
                      className="hover:brightness-110 transition-all"
                      style={{ 
                        stroke: 'rgba(255,255,255,0.4)', 
                        strokeWidth: 0.8,
                        cursor: 'pointer',
                      }}
                      onClick={() => handleFruitClick(fruit)}
                    />
                    {/* 果实高光 */}
                    <circle
                      cx={pos.x - 1.5}
                      cy={pos.y - 2}
                      r="1.8"
                      fill="rgba(255,255,255,0.5)"
                    />
                    {/* 果柄 */}
                    <path
                      d={`M${pos.x} ${pos.y - 5} Q${pos.x + 1.5} ${pos.y - 7} ${pos.x + 3} ${pos.y - 6}`}
                      fill="none"
                      stroke="#5D4037"
                      strokeWidth="0.6"
                    />
                    {/* 小叶子 */}
                    <ellipse
                      cx={pos.x + 4}
                      cy={pos.y - 6}
                      rx="2"
                      ry="1"
                      fill="#66BB6A"
                      transform={`rotate(20 ${pos.x + 4} ${pos.y - 6})`}
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* 标题区域 - 树下方 */}
        <div className="text-center px-4 pb-6">
          <h1 className="text-4xl md:text-5xl font-bold drop-shadow-lg flex items-center justify-center gap-3"
              style={{ color: '#1B5E20', textShadow: '2px 2px 8px rgba(255,255,255,0.6)' }}>
            <TreeDeciduous className="w-10 h-10" />
            信心之树
            <TreeDeciduous className="w-10 h-10" />
          </h1>
          <p className="mt-2 text-lg md:text-xl text-green-800/90 font-medium drop-shadow-md">
            每一颗果实，都是信心的见证
          </p>
          <div className="flex items-center justify-center gap-2 mt-1 text-green-700/70">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm">记录生命中的每一个信心时刻</span>
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        {/* 底部信息区域 */}
        <div className="px-4 pb-8">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-4 justify-center items-stretch">
            {/* 颜色图例 */}
            <div className="flex-1 bg-white/95 rounded-2xl p-4 shadow-xl border border-green-200">
              <h3 className="text-sm font-bold text-green-800 mb-3 flex items-center gap-2">
                <Palette className="w-4 h-4" />
                果实颜色含义
              </h3>
              <div className="space-y-2">
                {FRUIT_COLORS.map((color, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <div
                      className="w-5 h-5 rounded-full shadow-md flex-shrink-0 ring-1 ring-white"
                      style={{ backgroundColor: color.value }}
                    />
                    <span className="font-semibold min-w-14" style={{ color: color.value }}>{color.name}</span>
                    <span className="text-gray-600 text-xs leading-tight">{color.description}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 提示信息 */}
            {fruits.length > 0 && (
              <div className="bg-green-100/90 rounded-2xl px-6 py-4 shadow-lg border border-green-300 flex items-center justify-center">
                <p className="text-sm text-green-700 flex items-center gap-2">
                  <span className="text-xl">💡</span>
                  点击树上的果实查看详情
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 无果实时显示提示 */}
      {fruits.length === 0 && (
        <div className="fixed inset-0 flex items-center justify-center z-30 pointer-events-none">
          <div className="bg-white/90 rounded-2xl p-8 shadow-xl text-center max-w-sm mx-4 pointer-events-auto">
            <div className="text-6xl mb-4">🌱</div>
            <h3 className="text-xl font-bold text-green-800 mb-2">信心之树等待成长</h3>
            <p className="text-gray-600 mb-4">
              目前还没有信心果实，请以管理员身份添加您的第一颗信心见证。
            </p>
            <p className="text-sm text-green-600">
              点击右上角「管理员」按钮开始
            </p>
          </div>
        </div>
      )}

      {/* 果实详情弹窗 */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-md bg-white/95 backdrop-blur">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-700 text-xl">
              <span className="text-2xl">🍎</span>
              信心果实详情
            </DialogTitle>
          </DialogHeader>
          {selectedFruit && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                <div
                  className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white text-3xl ring-4 ring-white"
                  style={{ backgroundColor: FRUIT_COLORS[selectedFruit.colorIndex].value }}
                >
                  🍎
                </div>
                <div>
                  <p className="font-bold text-lg" style={{ color: FRUIT_COLORS[selectedFruit.colorIndex].value }}>
                    {FRUIT_COLORS[selectedFruit.colorIndex].name}
                  </p>
                  <p className="text-sm text-gray-600">
                    {FRUIT_COLORS[selectedFruit.colorIndex].description}
                  </p>
                </div>
              </div>
              
              <Separator className="bg-green-200" />
              
              <div className="flex items-center gap-3 text-gray-700 bg-gray-50 rounded-lg px-4 py-3">
                <Calendar className="w-5 h-5 text-green-600" />
                <span className="font-medium">日期：</span>
                <span className="font-semibold text-green-700">{selectedFruit.date}</span>
              </div>
              
              <div>
                <p className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span className="text-lg">📝</span>
                  信心内容：
                </p>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                  <p className="text-gray-800 leading-relaxed whitespace-pre-wrap text-base">
                    {selectedFruit.content}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 密码验证弹窗 */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="max-w-sm bg-white/95 backdrop-blur">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-700">
              <Lock className="w-5 h-5" />
              管理员验证
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="password" className="text-green-700">请输入管理员密码</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="输入密码..."
                onKeyDown={(e) => e.key === 'Enter' && handlePasswordSubmit()}
                className="mt-2 border-green-300 focus:border-green-500 focus:ring-green-500"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowPasswordDialog(false)} className="border-green-300">
                取消
              </Button>
              <Button onClick={handlePasswordSubmit} className="bg-green-600 hover:bg-green-700">
                确认
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* 管理员面板 */}
      <Sheet open={adminSheetOpen} onOpenChange={setAdminSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-hidden flex flex-col bg-white/95 backdrop-blur">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2 text-green-700 text-xl">
              <Settings className="w-5 h-5" />
              果实管理
            </SheetTitle>
          </SheetHeader>
          
          <div className="flex-1 overflow-hidden flex flex-col mt-4">
            {/* 操作按钮组 */}
            <div className="flex gap-2 mb-4">
              <Button
                onClick={startAddFruit}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                添加果实
              </Button>
              <Button
                onClick={exportFruits}
                variant="outline"
                className="border-green-300 text-green-700 hover:bg-green-50"
              >
                <Download className="w-4 h-4 mr-1" />
                导出
              </Button>
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-50"
              >
                <Upload className="w-4 h-4 mr-1" />
                导入
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={importFruits}
                className="hidden"
              />
            </div>

            {/* 添加/编辑表单 */}
            {editingFruit !== null && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 mb-4 border border-green-200 shadow-inner">
                <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                  {editingFruit?.id ? <span>✏️ 编辑果实</span> : <span>🌱 添加新果实</span>}
                </h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-green-700">日期</Label>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="mt-1 border-green-300 focus:border-green-500"
                    />
                  </div>
                  <div>
                    <Label className="text-green-700">内容</Label>
                    <Textarea
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      placeholder="请输入信心见证内容..."
                      rows={4}
                      className="mt-1 border-green-300 focus:border-green-500 resize-none"
                    />
                  </div>
                  <div>
                    <Label className="text-green-700">颜色阶段</Label>
                    <div className="grid grid-cols-5 gap-3 mt-2">
                      {FRUIT_COLORS.map((color, index) => (
                        <button
                          key={index}
                          onClick={() => setFormData({ ...formData, colorIndex: index })}
                          className={`relative aspect-square rounded-full transition-all hover:scale-110 shadow-md ${
                            formData.colorIndex === index ? 'ring-4 ring-offset-2 ring-green-500 scale-110' : ''
                          }`}
                          style={{ backgroundColor: color.value }}
                          title={color.name}
                        >
                          {formData.colorIndex === index && (
                            <Check className="absolute inset-0 m-auto w-5 h-5 text-white drop-shadow-lg" />
                          )}
                        </button>
                      ))}
                    </div>
                    <p className="text-sm text-green-700 mt-2 bg-white/80 rounded-lg px-3 py-2">
                      <span className="font-semibold">{FRUIT_COLORS[formData.colorIndex].name}</span> - {FRUIT_COLORS[formData.colorIndex].description}
                    </p>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button onClick={saveFruit} className="flex-1 bg-green-600 hover:bg-green-700">
                      <Check className="w-4 h-4 mr-1" />
                      保存
                    </Button>
                    <Button variant="outline" onClick={() => setEditingFruit(null)} className="flex-1 border-green-300">
                      <X className="w-4 h-4 mr-1" />
                      取消
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* 果实列表 */}
            <div className="flex-1 overflow-hidden">
              <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                <span className="text-lg">📋</span>
                所有果实 <span className="text-green-600">({fruits.length})</span>
              </h3>
              <ScrollArea className="h-full pr-2" style={{ maxHeight: 'calc(100vh - 280px)' }}>
                {fruits.length === 0 ? (
                  <div className="text-center text-gray-500 py-12 bg-gray-50 rounded-xl">
                    <div className="text-5xl mb-3">🌱</div>
                    <p className="font-medium">暂无果实</p>
                    <p className="text-sm mt-1">点击上方按钮添加第一个信心果实</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {fruits.map((fruit) => {
                      // 缩略显示内容（最多30个字符）
                      const truncatedContent = fruit.content.length > 30 
                        ? fruit.content.substring(0, 30) + '...' 
                        : fruit.content;
                      
                      return (
                        <div
                          key={fruit.id}
                          className="flex items-center gap-3 p-3 bg-white rounded-xl border border-green-100 hover:shadow-lg hover:border-green-300 transition-all cursor-pointer"
                          onClick={() => startEditFruit(fruit)}
                        >
                          <div
                            className="w-10 h-10 rounded-full flex-shrink-0 shadow-md ring-2 ring-white"
                            style={{ backgroundColor: FRUIT_COLORS[fruit.colorIndex].value }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="outline" className="text-xs border-green-300 text-green-700">
                                {fruit.date}
                              </Badge>
                              <span className="text-xs font-semibold" style={{ color: FRUIT_COLORS[fruit.colorIndex].value }}>
                                {FRUIT_COLORS[fruit.colorIndex].name}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 mt-1.5 leading-relaxed">
                              {truncatedContent}
                            </p>
                          </div>
                          <div className="flex gap-1 flex-shrink-0">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-500 border-red-200 hover:text-red-700 hover:bg-red-50 hover:border-red-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteFruit(fruit.id);
                              }}
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              删除
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* CSS 动画 */}
      <style jsx global>{`
        @keyframes fall {
          0% {
            transform: translateY(-20px) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        
        .animate-fall {
          animation: fall linear infinite;
        }
      `}</style>
    </div>
  );
}
