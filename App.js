import React, {useEffect, useMemo, useState} from "react";
import {Alert, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEYS = {account:"@mca/account", session:"@mca/session", profile:"@mca/profile", tasks:"@mca/tasks"};
const starterTasks = [
  {id:"1",title:"Review internship requirements",done:true},
  {id:"2",title:"Complete technical tasks T1-T6",done:true},
  {id:"3",title:"Develop Intern Companion",done:false},
  {id:"4",title:"Submit project documentation",done:false}
];
const defaultProfile = {name:"",email:"",college:"Dhanalakshmi College of Engineering",department:"EEE",role:"App Development"};

export default function App() {
  const [ready,setReady]=useState(false), [account,setAccount]=useState(null);
  const [profile,setProfile]=useState(defaultProfile), [draft,setDraft]=useState(defaultProfile);
  const [tasks,setTasks]=useState(starterTasks), [page,setPage]=useState("Dashboard");
  const [mode,setMode]=useState("Login"), [name,setName]=useState(""), [email,setEmail]=useState(""), [password,setPassword]=useState("");
  const [newTask,setNewTask]=useState(""), [editId,setEditId]=useState(null), [editText,setEditText]=useState("");
  const [question,setQuestion]=useState(""), [chat,setChat]=useState([{by:"Assistant",text:"Welcome! Ask me about your internship tasks and progress."}]);
  const [editingProfile,setEditingProfile]=useState(false);

  useEffect(()=>{(async()=>{
    try {
      const [a,s,p,t]=await Promise.all([AsyncStorage.getItem(KEYS.account),AsyncStorage.getItem(KEYS.session),AsyncStorage.getItem(KEYS.profile),AsyncStorage.getItem(KEYS.tasks)]);
      if(a)setAccount(JSON.parse(a)); if(p){setProfile(JSON.parse(p));setDraft(JSON.parse(p));}
      if(t)setTasks(JSON.parse(t)); if(s==="active"&&a)setPage("Dashboard");
    } catch(e){console.warn(e);} finally{setReady(true);}
  })();},[]);

  const done=useMemo(()=>tasks.filter(t=>t.done).length,[tasks]);
  const percent=tasks.length?Math.round(done/tasks.length*100):0;
  const saveTasks=async next=>{setTasks(next);await AsyncStorage.setItem(KEYS.tasks,JSON.stringify(next));};

  const auth=async()=>{
    const clean=email.trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean))return Alert.alert("Invalid email","Enter a valid email address.");
    if(password.length<6)return Alert.alert("Password","Use at least 6 characters.");
    if(mode==="Register"&&!name.trim())return Alert.alert("Name required","Enter your name.");
    if(mode==="Register"){
      const a={name:name.trim(),email:clean,password};
      const p={...defaultProfile,name:name.trim(),email:clean};
      setAccount(a);setProfile(p);setDraft(p);
      await AsyncStorage.setItem(KEYS.account,JSON.stringify(a));await AsyncStorage.setItem(KEYS.profile,JSON.stringify(p));
    } else if(!account||account.email!==clean||account.password!==password){
      return Alert.alert("Login failed","No matching local demo account. Register first or check your details.");
    }
    await AsyncStorage.setItem(KEYS.session,"active");setPage("Dashboard");
  };
  const logout=async()=>{await AsyncStorage.removeItem(KEYS.session);setPage("Login");setMode("Login");setPassword("");};
  const addTask=async()=>{if(!newTask.trim())return Alert.alert("Task required","Enter a task title.");await saveTasks([...tasks,{id:String(Date.now()),title:newTask.trim(),done:false}]);setNewTask("");};
  const toggle=async id=>saveTasks(tasks.map(t=>t.id===id?{...t,done:!t.done}:t));
  const remove=async id=>{
    const action=()=>saveTasks(tasks.filter(t=>t.id!==id));
    if(typeof window!=="undefined"&&window.confirm){if(window.confirm("Delete this task?"))await action();}
    else Alert.alert("Delete task","Are you sure?",[{text:"Cancel",style:"cancel"},{text:"Delete",style:"destructive",onPress:action}]);
  };
  const saveEdit=async id=>{if(!editText.trim())return Alert.alert("Task required","Task title cannot be empty.");await saveTasks(tasks.map(t=>t.id===id?{...t,title:editText.trim()}:t));setEditId(null);};
  const saveProfile=async()=>{if(!draft.name.trim())return Alert.alert("Name required","Enter your name.");setProfile(draft);setEditingProfile(false);await AsyncStorage.setItem(KEYS.profile,JSON.stringify(draft));};
  const ask=()=>{
    const q=question.trim();if(!q)return;
    const s=q.toLowerCase();let answer;
    if(s.includes("progress")||s.includes("complete")||s.includes("status"))answer=`You have completed ${done} of ${tasks.length} tasks (${percent}%). Check the Dashboard for your progress.`;
    else if(s.includes("task")||s.includes("todo"))answer="Open Tasks to add, complete, edit or delete your internship tasks.";
    else if(s.includes("profile")||s.includes("college"))answer="Open Profile to view or edit your name, college, department and internship role.";
    else answer="I can help with tasks, progress and profile details. Try asking “What is my progress?”";
    setChat([...chat,{by:"You",text:q},{by:"Assistant",text:answer}]);setQuestion("");
  };

  if(!ready)return <SafeAreaView style={S.center}><Text style={S.h1}>Intern Companion</Text><Text>Loading…</Text></SafeAreaView>;
  if(!account||page==="Login")return <SafeAreaView style={S.auth}><StatusBar barStyle="light-content"/><View style={S.brand}><Text style={S.brandName}>MEGSYRA</Text><Text style={S.authTitle}>Intern Companion</Text><Text style={S.subLight}>Your internship journey starts here.</Text></View><View style={S.card}><Text style={S.h1}>{mode==="Login"?"Welcome Back!":"Create Account"}</Text><Text style={S.muted}>{mode==="Login"?"Login to access your internship dashboard.":"Register to create your intern profile."}</Text>{mode==="Register"&&<Input value={name} onChangeText={setName} placeholder="Full Name"/>}<Input value={email} onChangeText={setEmail} placeholder="Email Address" keyboardType="email-address"/><Input value={password} onChangeText={setPassword} placeholder="Password (minimum 6 characters)" secureTextEntry/><Btn title={mode} onPress={auth}/><TouchableOpacity onPress={()=>setMode(mode==="Login"?"Register":"Login")}><Text style={S.link}>{mode==="Login"?"Don't have an account? Register":"Already registered? Login"}</Text></TouchableOpacity><Text style={S.note}>Demo authentication only. Details are stored locally on this device.</Text></View></SafeAreaView>;

  return <SafeAreaView style={S.app}><StatusBar barStyle="light-content"/><ScrollView contentContainerStyle={S.page}>
    <View style={S.hero}><Text style={S.heroTitle}>Intern Companion</Text><Text style={S.subLight}>Your internship journey starts here.</Text><View style={S.rowBetween}><View><Text style={S.welcome}>Welcome, {profile.name||account.name}!</Text><Text style={S.subLight}>{profile.email||account.email}</Text></View><Btn title="Logout" kind="red" onPress={logout}/></View></View>
    <View style={S.nav}>{["Dashboard","Tasks","Profile","Assistant"].map(x=><TouchableOpacity key={x} onPress={()=>setPage(x)} style={[S.navItem,page===x&&S.navActive]}><Text style={[S.navText,page===x&&S.navTextActive]}>{x}</Text></TouchableOpacity>)}</View>
    {page==="Dashboard"&&<><Text style={S.section}>Dashboard</Text><View style={S.row}>{[[tasks.length,"Total"],[done,"Completed"],[tasks.length-done,"Pending"]].map(([v,l])=><View style={S.stat} key={l}><Text style={S.statNum}>{v}</Text><Text style={S.muted}>{l}</Text></View>)}</View><View style={S.card}><View style={S.rowBetween}><Text style={S.cardTitle}>Internship Progress</Text><Text style={S.statNum}>{percent}%</Text></View><View style={S.track}><View style={[S.fill,{width:`${percent}%`}]}/></View><Text style={S.muted}>Keep going! Every task brings you closer to your goal.</Text></View><Text style={S.section}>Add New Task</Text><View style={S.card}><Input value={newTask} onChangeText={setNewTask} placeholder="Enter a task..."/><Btn title="+ Add Task" onPress={addTask}/></View><Text style={S.section}>My Internship Tasks</Text>{tasks.slice(0,4).map(t=><Task key={t.id} task={t} toggle={()=>toggle(t.id)}/>)}</>}
    {page==="Tasks"&&<><Text style={S.section}>My Internship Tasks</Text><View style={S.card}><Input value={newTask} onChangeText={setNewTask} placeholder="Enter a task..."/><Btn title="+ Add Task" onPress={addTask}/></View>{tasks.map(t=><View style={S.card} key={t.id}>{editId===t.id?<><Input value={editText} onChangeText={setEditText} placeholder="Task title"/><View style={S.row}><Btn title="Save" onPress={()=>saveEdit(t.id)}/><Btn title="Cancel" kind="blue" onPress={()=>setEditId(null)}/></View></>:<><Task task={t} toggle={()=>toggle(t.id)}/><View style={S.row}><Btn title="Edit" kind="blue" onPress={()=>{setEditId(t.id);setEditText(t.title);}}/><Btn title="Delete" kind="red" onPress={()=>remove(t.id)}/></View></>}</View>)}</>}
    {page==="Profile"&&<><Text style={S.section}>My Intern Profile</Text><View style={S.card}><View style={S.row}><View style={S.avatar}><Text style={S.avatarText}>{(profile.name||"A")[0].toUpperCase()}</Text></View><View><Text style={S.cardTitle}>{profile.name||account.name}</Text><Text style={S.muted}>{profile.email||account.email}</Text></View></View>{editingProfile?<><Input value={draft.name} onChangeText={v=>setDraft({...draft,name:v})} placeholder="Name"/><Input value={draft.college} onChangeText={v=>setDraft({...draft,college:v})} placeholder="College"/><Input value={draft.department} onChangeText={v=>setDraft({...draft,department:v})} placeholder="Department"/><Input value={draft.role} onChangeText={v=>setDraft({...draft,role:v})} placeholder="Internship Role"/><Btn title="Save Profile" onPress={saveProfile}/></>:<><ProfileLine label="College" value={profile.college}/><ProfileLine label="Department" value={profile.department}/><ProfileLine label="Internship Role" value={profile.role}/><Btn title="Edit Profile" onPress={()=>{setDraft(profile);setEditingProfile(true);}}/></>}</View></>}
    {page==="Assistant"&&<><Text style={S.section}>Internship Assistant</Text><View style={S.card}>{chat.map((m,i)=><View key={i} style={S.message}><Text style={S.sender}>{m.by}</Text><Text style={S.body}>{m.text}</Text></View>)}<Input value={question} onChangeText={setQuestion} placeholder="Ask about your internship..."/><Btn title="Send Question" onPress={ask}/><Text style={S.note}>This is a scripted keyword-based helper, not an external AI service.</Text></View></>}
    <Text style={S.footer}>MEGSYRA SOLUTIONS | INTERN COMPANION</Text>
  </ScrollView></SafeAreaView>;
}
function Input(props){return <TextInput {...props} placeholderTextColor="#8997aa" style={S.input}/>;}
function Btn({title,onPress,kind="green"}){return <TouchableOpacity onPress={onPress} style={[S.btn,kind==="red"?S.red:kind==="blue"?S.blue:S.green]}><Text style={S.btnText}>{title}</Text></TouchableOpacity>;}
function Task({task,toggle}){return <View style={S.task}><TouchableOpacity onPress={toggle} style={[S.check,task.done&&S.checked]}><Text style={S.checkText}>{task.done?"✓":""}</Text></TouchableOpacity><View style={{flex:1}}><Text style={[S.taskTitle,task.done&&S.strike]}>{task.title}</Text><Text style={S.muted}>{task.done?"Done":"Pending"}</Text></View></View>;}
function ProfileLine({label,value}){return <View style={S.profileLine}><Text style={S.muted}>{label}</Text><Text style={S.profileValue}>{value}</Text></View>;}

const S=StyleSheet.create({
  auth:{flex:1,backgroundColor:"#112d50",justifyContent:"center",padding:20},brand:{alignItems:"center",marginBottom:25},brandName:{fontSize:27,fontWeight:"900",letterSpacing:4,color:"#21977e"},authTitle:{fontSize:29,fontWeight:"800",color:"#fff",marginTop:12},subLight:{color:"#cfdaea",marginTop:5},auth:{flex:1,backgroundColor:"#112d50",justifyContent:"center",padding:20},
  app:{flex:1,backgroundColor:"#f2f5fa"},page:{padding:18,paddingBottom:40},hero:{backgroundColor:"#112d50",borderRadius:20,padding:23,marginBottom:16},heroTitle:{fontSize:29,fontWeight:"800",color:"#fff"},welcome:{fontSize:18,fontWeight:"800",color:"#fff",marginTop:22},rowBetween:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:10},nav:{flexDirection:"row",flexWrap:"wrap",gap:7,marginBottom:15},navItem:{backgroundColor:"#e3eaf4",padding:11,borderRadius:9},navActive:{backgroundColor:"#1766bd"},navText:{color:"#193657",fontWeight:"700"},navTextActive:{color:"#fff"},
  section:{fontSize:23,fontWeight:"800",color:"#112d50",marginTop:16,marginBottom:10},h1:{fontSize:23,fontWeight:"800",color:"#112d50"},muted:{color:"#74839a",marginTop:4,fontSize:14},card:{backgroundColor:"#fff",borderRadius:16,padding:17,marginBottom:13},row:{flexDirection:"row",gap:9,alignItems:"center"},stat:{flex:1,backgroundColor:"#fff",padding:15,borderRadius:14,alignItems:"center"},statNum:{fontSize:27,fontWeight:"900",color:"#21977e"},cardTitle:{fontSize:18,fontWeight:"800",color:"#112d50"},track:{height:11,backgroundColor:"#e4e9f0",borderRadius:10,marginVertical:13,overflow:"hidden"},fill:{height:11,backgroundColor:"#21977e"},input:{backgroundColor:"#f2f5fa",borderWidth:1,borderColor:"#d7e0ec",borderRadius:10,padding:13,color:"#193657",marginTop:11,fontSize:15},btn:{padding:13,borderRadius:10,alignItems:"center",marginTop:10,flex:1},green:{backgroundColor:"#21977e"},blue:{backgroundColor:"#1766bd"},red:{backgroundColor:"#df5551"},btnText:{color:"#fff",fontWeight:"800"},link:{textAlign:"center",color:"#21977e",fontWeight:"800",marginTop:18},note:{color:"#8997aa",fontSize:11,textAlign:"center",marginTop:13},task:{backgroundColor:"#fff",padding:14,borderRadius:13,flexDirection:"row",alignItems:"center",marginBottom:9},check:{width:29,height:29,borderRadius:7,borderWidth:2,borderColor:"#21977e",marginRight:12,alignItems:"center",justifyContent:"center"},checked:{backgroundColor:"#21977e"},checkText:{color:"#fff",fontSize:18,fontWeight:"900"},taskTitle:{color:"#193657",fontSize:15},strike:{textDecorationLine:"line-through",color:"#8794a8"},avatar:{width:58,height:58,borderRadius:30,backgroundColor:"#1766bd",alignItems:"center",justifyContent:"center",marginRight:12},avatarText:{color:"#fff",fontSize:26,fontWeight:"800"},profileLine:{paddingVertical:13,borderBottomWidth:1,borderBottomColor:"#e3eaf2"},profileValue:{color:"#193657",fontSize:16,marginTop:5},message:{padding:12,backgroundColor:"#f2f5fa",borderRadius:11,marginBottom:9},sender:{fontWeight:"800",color:"#21977e",marginBottom:4},body:{color:"#193657",lineHeight:21},footer:{textAlign:"center",color:"#8997aa",fontSize:10,marginTop:25},center:{flex:1,alignItems:"center",justifyContent:"center"}
});
