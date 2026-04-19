import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { debounce } from 'lodash';
import { useCallback, useEffect, useState } from "react";
import { Image, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import * as Progress from 'react-native-progress';
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchLocations, fetchWeatherForecast } from '../api/weather';
import { weatherImages } from '../constants';
import "../global.css";
import { getData, storeData } from '../utils/asyncStorage';


const HomeScreen = () =>  {
  const [showSeach, toggleSearch] = useState(false);
  const [locations, setLocations] = useState(([]));
  const [weather, setWeather] = useState<any>({})
  const [loading, setLoading] = useState(true);
  

  const handLocation = (loc: any)=>{
    //console.log('location: ',loc);
    setLocations([]);
    toggleSearch(false)
    setLoading(true);
    fetchWeatherForecast({
      cityName: loc.name,
      days: '7'
    }).then((data : any)=>{
      setWeather(data);
      setLoading(false);
      storeData('city', loc.name);
      //console.log('got forcast', data);
    })
  }

  const handleSearch = (value: string)=>{
    //fetch locaions 
    if(value.length>2){
        fetchLocations({cityName: value}).then((data : any)=>{
          setLocations(data);
    }) 
    }
  }

  useEffect(()=>{
    fetchMyWeatherdata();

  }, [])

  const fetchMyWeatherdata = async ()=>{
    let myCity = await getData('city');
    let cityName = 'Lusaka';
    if (myCity) cityName = myCity;
    fetchWeatherForecast({
      cityName,
      days: '7'
    }).then((data : any)=>{
      setWeather(data);
      setLoading(false);

    })
  }

  const handleTextDebounce = useCallback(debounce(handleSearch, 1200), []);

  const {current, location} = weather;

  return (
    <View style={styles.continer}>
      <Stack.Screen options={{ headerShown: false}}/>
      <StatusBar barStyle={"light-content"}/>
      <Image blurRadius={70} source={require("../assets/images/bg.png")}
      className="absolute h-full w-full"/>
      {
        loading? (
          <View className='flex-1 flex-row justify-center items-center'>
            <Progress.CircleSnail size={140} color='#0bb3b2'/>
          </View>

        ):(
          <SafeAreaView className="flex flex-1">
            {/*search section */}
            <View style={{height: '7%'}} className="mx-4 relative z-50">
              <View className="flex-row justify-end items-center rounded-full"
              style = {{backgroundColor: showSeach? "#808080": "transparent"}}>
                {
                  showSeach? (
                    <TextInput
                      onChangeText={handleTextDebounce}
                      placeholder="Search City"
                      placeholderTextColor={"lightgray"}
                      className="pl-5 h-12 pb-1 flex-1 text-base text-white"
                />
                  ):null
                }

                {/*reaction to the search bar*/}
                <TouchableOpacity
                  onPress={() => toggleSearch(!showSeach)}
                  style={{backgroundColor: "#808080"}}
                  className="rounded-full p-0 m-0"
                  >
                    {/* the actual icon and when it's pressed*/}
                    <Ionicons name="search-circle" size={50} color={"white"}/>
                  </TouchableOpacity>

              </View>
              {
                locations.length>0 && showSeach? (
                  <View className='absolute w-full p-2 bg-gray-300 top-16 rounded-3xl'>
                    {/*locations below the search bar*/}
                    {
                      locations.map((loc, index)=>{
                        let showBorder = index+1 != locations.length;
                        let borderClass = showBorder? ' border-b-2 border-b-gray-400' : " ";
                        return (
                          <TouchableOpacity //flex-1 items-center boarder-0 p-3 px-4 mb-1 border-b-gray-400
                          onPress={()=> handLocation(loc)}
                          key={index}
                          className={'flex-row flex-2 items-center border-0 p-3 px-5 mb-1'+borderClass}
                          >
                            <Ionicons name='location' size={25} color={"gray"}/>
                            <Text className='text-black text-lg ml-2'>{loc?.name}, {loc?.country}</Text>
                          </TouchableOpacity>
                        )
                      })
                    }
                  </View>
                ):null
              }
            </View>
            {/*forecast section*/}
            <View className='mx-4 flex justify-around flex-1 mb-2'>
              {/*location*/}
              <Text className='text-white text-center text-2xl font-bold'>
                {location?.name}
                <Text className='text-lg font-semibold text-gray-300'>
                  {", "+location?.country}
                </Text>
              </Text>
              {/*weather Image*/}
              <View className='flex-row justify-center'>
                <Image
                source={weatherImages[current?.condition?.text]}
                className='w-52 h-52'/>
              </View>
              {/*degree celcius*/}
              <View className='space-y-2'>
                <Text className='text-center font-bold text-white text-6xl ml-5'>
                  {current?.temp_c}°
                </Text>
                <Text className='text-center text-white text-xl ml-5 tracking-widest'>
                  {current?.condition.text}
                </Text>
              </View>
              {/*more stats*/}
              <View className='flex-row justify-between mx-4'>
                <View className='flex-row space-x-2 items-center'>
                  <Image source={require("../assets/icons/wind.png")} className='h-6 w-6'/>
                  <Text className='text-white font-semibold text-base ml-2'>
                    {current?.wind_kph+"km/h"}
                  </Text>
                </View>
                <View className='flex-row space-x-2 items-center'>
                  <Image source={require("../assets/icons/drop(1).png")} className='h-6 w-6'/>
                  <Text className='text-white font-semibold text-base ml-2'>
                    {current?.humidity+"%"}
                  </Text>
                </View>
                <View className='flex-row space-x-2 items-center'>
                  <Image source={require("../assets/icons/sun.png")} className='h-6 w-6'/>
                  <Text className='text-white font-semibold text-base ml-2'>
                    6:07 AM
                  </Text>
                </View>
              </View>
            </View>
            {/*forecast for the next days*/}
            <View className='mb-2 spcace-y-3'>
              <View className='flex-row items-center mx-5 space-x-2'>
                <Ionicons name="calendar" size={22} color={'white'}/>
                <Text className='text-white text-base ml-2'>Daily forcast</Text>
              </View>
              <ScrollView
              horizontal
              contentContainerStyle={{paddingHorizontal: 15}}
              showsHorizontalScrollIndicator={false}
              >
                {
                weather?.forecast?.forecastday?.map((item: any, index: any)=>{
                  let date = new Date(item.date);
                  let options = {weekday: 'long'};
                  let dayName = date.toLocaleDateString('en-US', options);
                  return (
                    <View
                    key={index}
                      className='flex justify-centered items-center w-24 rounded-3xl py-3 space-y-1 mr-4 mt-4'
                      style={{backgroundColor: '#80808066'}} //33 is 20% op and 1A is 10%
                      >
                        <Image source={weatherImages[item?.day?.condition?.text]}
                        className='h-11 w-11'/>
                        <Text className='text-white'>{dayName}</Text>
                        <Text className='text-white text-xl font-semibold'>{item?.day?.avgtemp_c}°</Text>
                      </View>
                  )
                })
              }
              </ScrollView>
            </View>
          </SafeAreaView>
        )
      }

    </View>
  );
}


const styles = StyleSheet.create({

  continer: {
    flex: 1,
    position: "relative"
  },

  SearchBar: {

  }

})

export default HomeScreen;
