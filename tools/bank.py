from parse import *
import markdown
from html.parser import HTMLParser
D={p['id']:p for p in papers}
categories=['系统基础','文件与命令','用户与权限','进程与存储','网络与服务','编辑器与 SSH','Shell 脚本','编译与开发']
labels=[
'0021162222 1133333333 3444444555 5555577747 0064263457 76',
'0260664444 4121313221 3111233555 5555577777 0013431124 76',
'0216601331 4144111202 2443233555 5567757744 0617333117 76',
'0666633123 1122337132 2103123555 5544445544 1356216174 16',
'0001623611 1241612222 1333344555 5555577777 0004124313 76',
'0611226114 2122515111 1223133344 4136615502 1613216523 16',
'0006662221 1112333333 3344444555 5555777777 0332213337 76']
for i,p in enumerate(papers):
    p['t']=int(labels[i//52].replace(' ','')[i%52])
    p['q']=re.sub('_{4,}','______',p['q'].replace('(  )','（　）').replace('自已','自己').replace('给出一分命令','给出一条命令')).replace(chr(96)*3,'~~~')
    if p.get('o'):assert p['a'][0] in 'ABCD' and len(set(p['o']))==4,p
for n,k in json.loads(read(base/'mapping.json')).items():
    n=int(n)
    assert n in renq
    p=D[k]
    p['r']=n
    if n<=210 and rena[n][0]==p['a'][0]:
        alt=re.sub('^[A-D][，,、。 ]*','',rena[n]).strip()
        if 25<len(alt)<200 and not re.search('选项|本题|[A-D]、|[A-D]中|[A-D]项|\\n|错误|[＄＊]',alt):p['note']=alt
    if n in [261,263,265]:
        lines=rena.get(n,'').splitlines()[1:]
        if len(lines)==10:
            for j,line in enumerate(lines):
                if not p['e'][j] and len(line)<180:p['e'][j]=line.strip('；;')
def edit(k,q=None,a=None,e=None,opt=None):
    p=D[k]
    if q:p['q']=q
    if a:p['a']=[a]
    if e:p['e']=[e]
    if opt:p['o'][ord(p['a'][0])-65]=opt
    p.pop('note',None)
    p['fix']=True
D['1-1']['q']='操作系统负责管理计算机系统的（　），其中包括处理机、存储器、设备和文件。'
edit('1-11','在当前目录下将文件 file 重命名为 text，应使用哪条命令？',e='mv 可以移动或重命名文件。原题中 cat file > text 只会把内容写入另一个文件，原文件仍然存在。',opt='mv file text')
edit('1-32','Emacs 模式行中，“%%” 通常表示哪种状态？',e='两个百分号表示缓冲区只读且没有未保存的修改。',opt='缓冲区只读，内容未修改')
D['1-32']['o'][0]='缓冲区可写，未保存'
edit('2-17','要统计当前目录及其子目录占用的磁盘空间，可以执行哪条命令？')
edit('2-19','在传统的 eth 编号方式下，第三块以太网卡通常对应哪个接口名？',e='传统名称从 eth0 开始计数，第三块网卡对应 eth2。现代系统也常采用可预测的接口名称。')
edit('2-31','Emacs 模式行状态字段中的 “**” 通常表示什么？',e='两个星号表示缓冲区可写且已经修改，尚未保存。')
edit('2-44','传统 Linux 分区方案中，用来在磁盘上提供交换空间的分区称为______。','交换分区','可通过交换分区或交换文件提供交换空间。')
edit('1-46',a='$'+'{nu}bbb')
edit('4-15','下列哪个工具主要用于按块复制和转换数据？',e='dd 用于复制和转换数据，du 统计目录占用，df 查看文件系统空间，fsck 检查文件系统。')
edit('4-18','匹配以数字串 001 结尾的行，可以使用哪个正则表达式？')
edit('4-19','使用传统 MBR 分区表时，一个硬盘最多可以划分多少个主分区？')
edit('4-27','以下哪一项是 Linux 常用的原生磁盘文件系统系列？',e='不同发行版的默认文件系统有所不同。ext2、ext3、ext4 均属 ext 系列。')
edit('4-42',a='字符')
edit('4-47',a='let c=a+b')
edit('5-1','以下哪个内核版本号的主版本为 4、次版本为 6？',e='4.6.22 中前两段是 4 和 6。用次版本奇偶判断开发版的旧规则不适用于现代内核。')
edit('5-7','以下是 ps 输出的部分字段。哪个进程的 NI 值最小？\n~~~text\nPID   PRI    NI    CMD\n  1    80   -10    init\n  3    60    15    rcu_gp\n 63    80   -15    cpuhp\n 12     9     -    migration\n~~~',e='cpuhp 的 NI 为 -15，小于 -10 和 15。横线表示此项不适用。')
edit('5-14','要连同内容一起删除实验目录 ./demo，应使用哪条命令？',e='rm -r 会递归处理目录。操作前应核实路径和内容。')
D['5-14']['o']=[x.replace('/tmp','./demo') for x in D['5-14']['o']]
edit('5-21','文件 fruits 的三列依次是名称、数量和价格。按数量从多到少排序，应使用哪条命令？\n~~~text\nbanana:30:5.5\napple:10:2.5\npear:90:2.3\norange:20:3.4\n~~~')
edit('5-32','在 Emacs 中退出编辑器，并在退出前提示保存已修改的文件，应使用哪个组合键？','B')
edit('5-45',a='find /home -name "*.dat"',e='-name 按名称查找。给 *.dat 加上引号，让 find 接收完整模式，防止 Shell 先展开它。')
edit('6-14','使用 userdel -r 删除普通用户时，下列哪项通常不会随之自动删除？',e='-r 会一并删除家目录及邮件池，存放在其他位置的文件通常需要另行处理。')
D['6-14']['o']=['用户的家目录','用户在家目录外自行创建的普通文件','本地用户的 /etc/passwd 记录','该用户家目录内的普通文件']
D['6-17']['o'][1]='将光标移到第 1 行，在普通模式下输入 5yy，再移到目标行按 p'
edit('6-35',opt='显示变量的值：echo $FRUIT')
edit('6-49','要直接通过 ./script.sh 运行脚本，当前用户必须拥有该脚本的______权限。')
edit('7-11','假设归档目录已存在且没有同名文件。怎样把当前目录和子目录中以 .log 结尾的普通文件移到 /var/logs/archive/？',opt=r'find . -type f -name "*.log" -exec mv {} /var/logs/archive/ \;')
edit('7-13','用一条 mkdir 命令递归创建 /var/log/app/error，指定新建的末级目录权限为 755，且不打印创建信息，应如何操作？',e='-p 自动创建缺失的上级目录，-m 指定末级目录权限。-v 会打印创建过程。')
edit('7-19','假设文件系统直接创建在 /dev/sda 上并已挂载，怎样以易读单位显示其空间使用情况？')
edit('7-24','使用 ip 工具临时关闭网络接口 eth0，应该执行哪条命令？',opt='ip link set dev eth0 down')
D['1-51']['q']=D['1-51']['q'].replace('cp /tmp/source/test.c','cp /tmp/source/test.c .')
D['1-51']['a'][1]='chmod u+w test.c'
D['1-51']['e'][1]='给当前文件的所有者增加写权限即可。'
D['1-52']['a'][1]='$(($m % 100))'
D['4-52']['q']=D['4-52']['q'].replace('分别执行下列命令','每组命令均从 nu=aaa 开始，分别执行下列命令')
D['6-51']['q']=D['6-51']['q'].replace("'$!'","'!$'")
D['6-51']['a'][-1]='5'
D['6-51']['e'][-1]='!$ 匹配以感叹号结束的行。第 5 行以 ! 结尾，第 3 行末尾是句点。'
D['6-51']['fix']=True

aliases={
'1-42':[['源代码包']],'1-43':[['管道','|']],'1-46':[['nu=$'+'{nu}bbb','"$nu"bbb']],'1-49':[[':10,15s/abc/efg',':10,15s/abc/efg/','10,15s/abc/efg/']],
'2-43':[['上级目录','父目录']],'2-44':[['swap','Swap','swap分区','SWAP']],'2-46':[['/dev/hdb3']],'2-47':[['head -n 10 file | tail -n 6',"sed -n '5,10p' file"]],'2-48':[['ls abc*','ls -d abc*']],'2-50':[['systemctl']],
'3-42':[['管道','|']],'3-46':[['/dev/hdc'],['/dev/hdc2']],'3-50':[['break 15 if i==6','break 15 if i == 6','b 15 if i == 6']],
'4-43':[['普通模式','一般模式']],'4-46':[['改名','重新命名']],'4-47':[['((c=a+b))','c=$((a+b))','c=$((a + b))']],'4-49':[['gcc -o f1 f1.c']],'4-50':[['rsyslog']],
'5-44':[['dhcp']],'5-45':[["find /home -name '*.dat'"]],'5-49':[['grep -c ASDF file1','grep -c "ASDF" file1','grep ASDF file1 | wc -l']],
'6-42':[['管道符','|']],'6-45':[['所有者','属主','文件属主']],'6-48':[['Esc','esc']],'6-49':[['执行','x']],
'7-43':[['pid','进程号']],'7-45':[['userdel --remove student']],'7-49':[['ps aux']],'7-50':[['Makefile','GNUmakefile']],
'1-51':[[],['chmod a+w test.c','chmod a+rw test.c','chmod +w test.c'],[':%s/This/That/g',':1,$s/This/That/g','%s/This/That/g'],[],['wq'],[],[],['gcc -g -o mytest test.c'],[],['b 3']],
'1-52':[[],['$[ $m % 100 ]','$(($m%100))','$((m%100))'],['while :']],
'2-51':[[],[],[],[],[],['b 11'],['n'],['c']],'3-52':[[],['$((RANDOM % 3))','$((RANDOM%3))']],
'5-51':[[],[],[],[],[],[],['makefile'],[],['b func1'],['s']],'7-51':[[],[],[],[],[],[],['b app.c:22'],['bt']]}
for k,x in aliases.items():D[k]['alt']=x
for k in ('2-41','6-43'):D[k]['swap']=True
titles='编辑、传输与调试 C 程序|补全猜数字脚本|远程编译与调试|变量继承与字节统计|远程登录与进程管理|补全猜拳脚本|通配符与最值统计|分析 Shell 输出|免密登录与构建|文本处理与循环|目录路径与行匹配|数字比较与子进程|远程构建与调试|日志分析脚本'.split('|')
for p,title in zip([v for v in papers if len(v['a'])==10],titles):
    p['title']=title
    assert re.findall('【([0-9]+)】',p['q'])==list(map(str,range(1,11)))
groups=['1-7 2-2 3-2','1-27 2-10 7-26','1-29 2-29','1-31 2-30','1-34 2-33','1-40 2-40','1-14 3-9','1-37 3-38 7-35','1-2 5-2','1-3 5-18','1-35 7-33','2-7 3-13','2-18 7-7','3-6 4-23','3-15 4-25','3-32 4-30','3-31 6-15','3-14 7-23','3-34 7-38','4-3 6-35','4-13 6-40','4-38 7-34','4-31 6-37','1-43 3-42 6-42','2-42 3-43 7-41','4-24 7-15']
for group in groups:
    items=group.split()
    for k in items:
        D[k]['canonical']=items[0]
        D[k]['siblings']=items
for i,part in enumerate(extras,1):
    related=[l for l in part.splitlines() if '类似题' in l or '变式练习' in l]
    assert len(related)==52
    for j,l in enumerate(related,1):
        if '——' in l:
            q,x=l.split('——',1)
            if '答案' in x:D[f'{i}-{j}']['related']=[flat(q.split('：**',1)[-1]),flat(x)]
for p in papers:
    if 'o' not in p and 'title' not in p:assert p['q'].count('______')==len(p['a']),p
    assert '<style' not in p['q'] and len(p['a']) and all(p['a'])
class Safe(HTMLParser):
    def __init__(self):super().__init__();self.out=''
    def handle_starttag(self,tag,attrs):
        if tag in 'h3 h4 h5 table thead tbody tr th td pre code b strong em ol li ul br p blockquote hr'.split():self.out+='<'+tag+'>'
    def handle_endtag(self,tag):
        if tag in 'h3 h4 h5 table thead tbody tr th td pre code b strong em ol li ul p blockquote'.split():self.out+='</'+tag+'>'
    def handle_data(self,data):self.out+=html.escape(data)
notes=[]
for section in re.split('(?m)^## ',read(base/'ren/README.md'))[1:]:
    title,src=section.split('\n',1)
    if '贡献者' in title:break
    safe=Safe()
    safe.feed(markdown.markdown(src,extensions=['tables','fenced_code','sane_lists']))
    notes.append([title.strip(),safe.out])
# Editorial fixes for transcribed exercises and expanded per-blank explanations.
D['1-41']['related']=['冯·诺依曼计算机的五大基本部件是运算器、控制器、______、输入设备和输出设备。','答案：存储器。']
D['1-51']['e']=[
'mkdir 新建目录。使用绝对路径可避免依赖当前工作目录。','u 表示文件所有者，+w 只增加写权限。','在 vi 中从第 1 行到最后一行执行替换，g 表示替换同一行内的所有匹配项。','普通模式下 dd 删除当前行。',':wq 写入文件并退出。','scp 的目的地格式为 用户名@主机:路径，冒号后不加空格。','ssh 使用用户名和服务器地址建立远程会话。','-g 保留调试信息，-o 指定输出文件名。','gdb 后跟要调试的可执行文件名。','break 后跟行号，在该行处暂停。']
D['1-52']['e']=[
'首行指定执行脚本的 Bash 解释器。','使用算术扩展对随机数取余，得到 0 到 99 之间的整数。','true 总是返回成功，while 循环直到遇到 break。','read 的 -p 选项显示输入提示，并将用户输入保存到 n。','两个数相等时跳出当前循环。','-gt 作整数大于比较，处理猜测值过大的情况。','其余情况即猜测值过小。','fi 结束条件判断。','done 结束循环体。','执行到此说明已经猜中，输出提示。']
D['2-51']['q']=D['2-51']['q'].replace('加入调试选项进行编译后','假设编译输出的可执行文件名为 main，且 #include 在第 1 行')
D['2-51']['a'][5]='break 9'
D['2-51']['alt'][5]=['b 9','break main.c:9','b main.c:9']
D['2-51']['fix']=True
D['2-51']['e']=['-r 递归复制整个目录。','用户和主机之间用 @ 分隔。','-g 让编译器生成调试信息。','-L 指定库搜索目录，-I 指定头文件搜索目录。','gdb 加载编译得到的 main。','从 #include 开始数，调用 add 的语句是这里展示的第 9 行。','next 执行整行并跳过函数内部的单步跟踪。','continue 从断点处继续运行。','Makefile 描述目标、依赖和构建规则。','请求执行 Makefile 中定义的 clean 目标。']
D['2-52']['e']=['ex1 先打印分隔线。','ex2 从 ex1 继承环境变量 score=100。','ex2 修改变量后再调用 ex3，此时 ex3 继承的是 90。','ex2 退出后，ex1 输出第二条分隔线。','子进程对环境变量的修改不影响父进程，ex1 启动的 ex3 读到 100。','按字节数从小到大排序。echo -n 省略末尾换行，a 占 1 字节。','echo 默认在 a 后输出换行，共 2 字节。','写入 4096 次，每次 1 字节。','写入 4096 次，每次 a 加换行共 2 字节。','wc 合计 1 + 2 + 4096 + 8192 = 12291 字节。']
D['2-52']['q']=D['2-52']['q'].replace('继续执行以下shell命令','假设 file1 至 file4 此前不存在，使用英文环境，继续执行以下 Shell 命令')
D['3-51']['q']=D['3-51']['q'].replace('保存并退出emacs','保存文件，然后另行退出 Emacs').replace('强制结束该进程','请求终止该进程')
D['3-51']['e'][8]='从 ps 输出找到 test 的进程号 1677。kill 默认发送 SIGTERM 请求进程退出。'
D['3-52']['e']=['第一行指定 Bash 解释器。','对 3 取余得到 0、1 或 2，分别作为数组下标。','用花括号展开数组中下标为 num 的元素。','-p 后跟提示文本，输入保存到 person 变量。','case 使用 in 引出模式匹配分支。','人出剪刀，电脑出石头，电脑胜。','双方都出剪刀，平局。','人出剪刀，电脑出布，人胜。','星号匹配其余所有输入。','esac 结束 case。']
D['4-52']['q']=D['4-52']['q'].replace('ls file ||','ls file 2>/dev/null ||')
D['4-52']['e'][2]='双引号中变量仍会展开，但不会进一步把星号展开为文件名。'
D['6-51']['e'][7]='goo* 要求至少一个 o，因此第 1、3、4、5 行匹配。'
D['7-4']['q']='使用 Shell 通配符匹配非隐藏文件，文件名至少有 4 个字符、以 log 结尾且首字符不是 s，应选哪一项？'
for p in papers:
    assert all(p['e']),p['id']
    if p.get('related') and '次版本' in p['related'][0] and ('稳定' in p['related'][0] or '开发' in p['related'][0]):
        p['related']=['现代 Linux 内核能仅按次版本号的奇偶判断稳定性吗？','不能。该约定只适用于部分早期内核系列。']
notes[24]=[notes[24][0],'<p>常见版本号如 <code>4.16.13</code>，按本题库中的说法，主版本号为 4，次版本号为 16，修订号为 13。</p><p>早期内核系列曾以次版本号奇偶区分开发版与稳定版。现代内核不能据此判断版本的稳定性或长期支持状态。</p>']
if __name__=='__main__':
    print('papers',len(papers),'unique',len(set(p.get('canonical',p['id']) for p in papers)),'notes',len(notes),'related',sum('related' in p for p in papers))
    print(D['1-1'])
