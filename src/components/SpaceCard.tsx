import { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

type SpaceCardProps = {
    title:string;
    description:string;
}

export default function SpaceCard({title,description}:SpaceCardProps){
    const [isFavourite,setIsFavourite]=useState(false);

    return(
        <View style={{
  flex: 1,
  padding: 25,
  paddingTop: 60,
  margin: 10,
  backgroundColor: '#0B1026'
}}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{description}</Text>
            <Pressable onPress={()=>setIsFavourite(prev=>!prev)}>
                <Text style={styles.favourite}>{isFavourite ? 'Remove from Favourites' : 'Add to Favourites'}</Text>
            </Pressable>
        </View>
    );
}

const styles=StyleSheet.create({
    title:{
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    subtitle:{  
        fontSize: 18,
        color: '#A5B4FC',
        marginTop: 10,
    },
    favourite:{
        fontSize: 16,
        color: '#fb24de',
        marginTop: 10,
    }
})